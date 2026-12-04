"""Collect the site's current content into seed.json for the one-off Sanity import (import.mjs).

Uses the build's own data and helpers so the import matches what the site shows today.
    python3 tools/sanity/export.py
"""
import html
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'build'))

import build as B  # noqa: E402
import sitedata as S  # noqa: E402
from render import local_href  # noqa: E402

text = lambda h: html.unescape(re.sub(r'<[^>]+>', '', h or '')).strip()


def links_local(h):
    """Point links at the new site's paths so they keep working once content comes from Sanity."""
    return re.sub(r'<a href="([^"]*)"', lambda m: f'<a href="{html.escape(local_href(html.unescape(m.group(1))), quote=True)}"', h or '')


def export_blocks(bs):
    """Live-site blocks -> a list of {kind, html|src|alt|url} for the importer."""
    out = []
    for b in bs:
        t = b['t']
        if t == 'p' and b.get('html', '').strip():
            out.append({'kind': 'html', 'html': f'<p>{links_local(b["html"])}</p>'})
        elif t in ('h2', 'h3', 'h4'):
            out.append({'kind': 'html', 'html': f'<{t}>{links_local(b["html"])}</{t}>'})
        elif t in ('h5', 'h6'):
            out.append({'kind': 'html', 'html': f'<h4>{links_local(b["html"])}</h4>'})
        elif t in ('ul', 'ol'):
            items = ''.join(f'<li>{links_local(i)}</li>' for i in b['items'])
            out.append({'kind': 'html', 'html': f'<{t}>{items}</{t}>'})
        elif t == 'quote':
            out.append({'kind': 'html', 'html': f'<blockquote>{links_local(b.get("html") or b.get("text", ""))}</blockquote>'})
        elif t == 'button' and b.get('href'):
            out.append({'kind': 'html', 'html': f'<p><a href="{html.escape(local_href(b["href"]), quote=True)}">{html.escape(b.get("text", ""))}</a></p>'})
        elif t == 'img' and b.get('src'):
            out.append({'kind': 'image', 'src': b['src'], 'alt': b.get('alt', '')})
        elif t == 'video' and B.yt_id(b.get('src')):
            out.append({'kind': 'youtube', 'url': f'https://www.youtube.com/watch?v={B.yt_id(b["src"])}'})
    return out


def doctors():
    out = []
    for i, d in enumerate(S.DOCTORS):
        bs = [b for b in B.blocks(d['href']) if b['t'] != 'button']
        vids = [B.yt_id(b['src']) for b in bs if b['t'] == 'video' and B.yt_id(b.get('src'))]
        quals_block = next((b for b in bs if b['t'] in ('h4', 'p') and re.fullmatch(r'\(.*\)', text(b.get('html', '')))), None)
        bio = [b for b in bs if b is not quals_block and b['t'] not in ('video', 'h4')]
        thumb = os.path.join(ROOT, 'assets', 'img', 'video-thumbs', d['photo'] + '.webp')
        out.append({
            'slug': d['slug'], 'name': d['name'], 'order': (i + 1) * 10,
            'photo': d['img'], 'qualifications': text(quals_block['html']).strip('() ') if quals_block else d['quals'],
            'role': d.get('role', ''), 'interests': d['interest'], 'consultingDays': d.get('days', ''),
            'newPatients': d.get('new', ''), 'note': d.get('note', ''),
            'bio': export_blocks(bio),
            'video': f'https://www.youtube.com/watch?v={vids[0]}' if vids else '',
            'videoThumbnail': f'/assets/img/video-thumbs/{d["photo"]}.webp' if os.path.exists(thumb) else '',
        })
    return out


def faqs():
    page = B.CONTENT['/faqs/']
    return [{'question': b['q'], 'answer': export_blocks(b['a']), 'order': (i + 1) * 10}
            for i, b in enumerate(b for b in page['blocks'] if b['t'] == 'qa')]


def posts():
    out = []
    for p in B.posts():
        bs = [dict(b) for b in p['blocks']]
        if bs and bs[0]['t'] in ('h1', 'h2', 'h3') and B.clean_text(bs[0].get('text', '')).lower() == p['h1'].lower():
            bs = bs[1:]
        out.append({'slug': p['slug'], 'title': p['h1'], 'publishedAt': p['date'].isoformat(), 'topic': p['topic'],
                    'image': p.get('featured') or '', 'body': export_blocks(bs),
                    'seoTitle': p['title'], 'seoDescription': p.get('description') or ''})
    return out


def fees():
    t = open(os.path.join(ROOT, 'tools', 'build', 'templates', 'fees.html'), encoding='utf-8').read()
    def rows(table):
        return [{'name': text(n), 'detail': text(sub), 'fee': text(f), 'rebate': text(r), 'gap': text(g)}
                for n, sub, f, r, g in re.findall(r'<tr><th scope="row">(.*?)<span class="fee-sub">(.*?)</span></th><td data-label="Fee">(.*?)</td><td data-label="Medicare rebate\*">(.*?)</td><td data-label="Out-of-pocket">(.*?)</td></tr>', table)]
    tables = re.findall(r'<tbody>(.*?)</tbody>', t, re.S)
    sec = lambda start, end: t[t.index(start):t.index(end, t.index(start))]
    glance = [{'title': text(a), 'price': text(re.sub(r'<a class="fp-ast".*?</a>', '', b)), 'detail': text(c)}
              for a, b, c in re.findall(r'<li>\s*<h3>(.*?)</h3>\s*<p class="fp-price">(.*?)</p>\s*<p>(.*?)</p>\s*</li>', sec('fp-glance__cards', '</ul>'), re.S)]
    bulk_hi = [{'title': text(a), 'detail': text(b)} for a, b in re.findall(r'<strong>(.*?)</strong><span>(.*?)</span>', sec('fp-bb__list', '</ul>'))]
    return {
        'glance': glance,
        'skinRows': rows(tables[0]),
        'skinNotes': [text(x) for x in re.findall(r'<p class="fees__fund">(.*?)</p>', t)],
        'tbmFee': text(re.search(r'component is <strong>(.*?)</strong>', t).group(1)),
        'gpRows': rows(tables[1]),
        'telehealthRows': rows(tables[2]),
        'telehealthNote': text(re.search(r'<div class="fp-tablecard" id="telehealth">.*?<p class="fp-note">(.*?)</p>', t, re.S).group(1)),
        'bulkHighlights': bulk_hi,
        'bulkBilled': [text(x) for x in re.findall(r'<li>(.*?)</li>', sec('id="bulk-title"', '</ul>'))],
        'payment': [{'title': text(a), 'text': text(b)} for a, b in re.findall(r'<article>\s*<svg.*?</svg>\s*<h3>(.*?)</h3>\s*<p>(.*?)</p>', sec('class="fp-pay"', '</section>'), re.S)],
        'faqs': [{'question': text(q), 'answer': text(a)} for q, a in re.findall(r'<summary>(.*?)</summary>\s*<p>(.*?)</p>', sec('id="fees-faq"', '</section>'), re.S)],
        'importantInfo': [text(x) for x in re.findall(r'<li>(.*?)</li>', sec('class="fp-info"', '</aside>'))],
    }


def settings():
    return {'phone': S.PHONE, 'afterHours': '134 100', 'fax': '(07) 3207 7755', 'email': 'reception@sunstatefamilypractice.com.au',
            'address': '127 Link Road, Victoria Point, QLD 4165', 'bookingUrl': S.HOTDOC,
            'hours': [{'days': 'Mon to Thurs', 'times': '7.30am to 6.30pm'}, {'days': 'Fri', 'times': '7.30am to 5pm'},
                      {'days': 'Saturday', 'times': '8am to 1pm'}, {'days': 'Sundays', 'times': 'Opening soon'}],
            'hoursNote': 'All by Appointment. Some days, we will close earlier, depending on last patient, to support the well being of our staff.',
            'facebook': 'https://www.facebook.com/SunstateFamilyPractice', 'youtube': 'https://www.youtube.com/@SunstateFamilyPracticeandSkinC', 'instagram': ''}


if __name__ == '__main__':
    seed = {'settings': settings(), 'fees': fees(), 'doctors': doctors(), 'faqs': faqs(), 'posts': posts()}
    out = os.path.join(HERE, 'seed.json')
    json.dump(seed, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    f = seed['fees']
    print('doctors', len(seed['doctors']), '| faqs', len(seed['faqs']), '| posts', len(seed['posts']),
          '| fees: glance', len(f['glance']), 'skin', len(f['skinRows']), 'gp', len(f['gpRows']), 'tele', len(f['telehealthRows']),
          'bulkHi', len(f['bulkHighlights']), 'bulk', len(f['bulkBilled']), 'pay', len(f['payment']), 'faqs', len(f['faqs']), 'info', len(f['importantInfo']))
