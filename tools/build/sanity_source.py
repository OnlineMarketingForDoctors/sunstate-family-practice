"""Editable content from Sanity, shaped like the build's local data.

The build reads Sanity when SANITY_READ_TOKEN is set (as on Vercel) and must succeed then, so stale
content is never published by accident. Without a token it falls back to the content in this repo.
"""
import html
import json
import os
import re
import urllib.parse
import urllib.request

PROJECT, DATASET, VERSION = '7kczfaut', 'production', 'v2024-01-01'
IMG = '?w=1600&fit=max&auto=format'

# rich text with image URLs resolved
RT = '[]{..., _type == "image" => {..., "url": asset->url}}'
QUERY = f'''{{
  "settings": *[_id == "siteSettings"][0],
  "fees": *[_id == "feesPage"][0],
  "doctors": *[_type == "doctor"] | order(order asc) {{..., "slug": slug.current, "photo": photo.asset->url, "thumb": videoThumbnail.asset->url, bio{RT}}},
  "faqs": *[_type == "faq"] | order(order asc) {{question, answer{RT}}},
  "posts": *[_type == "post"] | order(publishedAt desc) {{..., "slug": slug.current, "image": image.asset->url, body{RT}}}
}}'''


def fetch():
    token = os.environ.get('SANITY_READ_TOKEN')
    if not token:
        return None
    url = f'https://{PROJECT}.api.sanity.io/{VERSION}/data/query/{DATASET}?' + urllib.parse.urlencode({'query': QUERY, 'perspective': 'published'})
    req = urllib.request.Request(url, headers={'Authorization': f'Bearer {token}'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)['result']


# ------------------------------------------------------------- rich text -> build blocks

def _spans(block):
    links = {m['_key']: m for m in block.get('markDefs') or [] if m.get('_type') == 'link'}
    out = []
    for c in block.get('children') or []:
        t = html.escape(c.get('text', ''), quote=False).replace('\n', '<br>')
        for m in c.get('marks') or []:
            if m == 'strong':
                t = f'<strong>{t}</strong>'
            elif m == 'em':
                t = f'<em>{t}</em>'
            elif m in links:
                t = f'<a href="{html.escape(links[m].get("href", ""), quote=True)}">{t}</a>'
        out.append(t)
    return ''.join(out)


def pt_to_blocks(pt):
    """Portable Text -> the build's block dicts (p, h2-h4, ul/ol, quote, img, video)."""
    out, lst = [], None
    for b in pt or []:
        kind = b.get('_type')
        if kind == 'block' and b.get('listItem'):
            t = 'ol' if b['listItem'] == 'number' else 'ul'
            if not lst or lst['t'] != t:
                lst = {'t': t, 'items': []}
                out.append(lst)
            lst['items'].append(_spans(b))
            continue
        lst = None
        if kind == 'block':
            h = _spans(b)
            style = b.get('style') or 'normal'
            if not re.sub(r'<[^>]+>', '', h).strip():
                continue
            if style in ('h2', 'h3', 'h4'):
                out.append({'t': style, 'html': h, 'text': html.unescape(re.sub(r'<[^>]+>', '', h))})
            elif style == 'blockquote':
                out.append({'t': 'quote', 'html': h})
            else:
                out.append({'t': 'p', 'html': h})
        elif kind == 'image' and b.get('url'):
            out.append({'t': 'img', 'src': b['url'] + IMG, 'alt': b.get('alt', '')})
        elif kind == 'youtube' and b.get('url'):
            out.append({'t': 'video', 'src': b['url']})
    return out


def tel(phone):
    digits = re.sub(r'\D', '', phone or '')
    return 'tel:+61' + digits[1:] if digits.startswith('0') else 'tel:' + digits


def plain(pt):
    return ' '.join(re.sub(r'<[^>]+>', '', b.get('html', '')) for b in pt_to_blocks(pt) if b['t'] == 'p')
