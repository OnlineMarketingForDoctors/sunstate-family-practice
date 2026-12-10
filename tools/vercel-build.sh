#!/usr/bin/env bash
# Vercel build: the Sanity Studio first (published with the site at /studio), then the Next.js site,
# which reads content from Sanity when SANITY_READ_TOKEN is set. Only out/ is served.
set -euo pipefail
cd "$(dirname "$0")/.."

(cd studio && npm ci --no-audit --no-fund --loglevel=error && npx sanity build dist --yes)
rm -rf public/studio
cp -r studio/dist public/studio
# the Studio is part of the noindexed site too
sed -i 's#<head>#<head><meta name="robots" content="noindex, nofollow">#' public/studio/index.html

# smaller copies of new or changed photos (responsive images, lib/site/images.js)
node tools/image-variants.mjs
npx next build
echo "out/: $(find out -name index.html | wc -l) pages"
# minified stylesheet and script with content-hashed names, cached for a year (vercel.json)
node tools/minify-assets.mjs
# the deployment with its routes, including the redirects from Sanity (Site settings > Redirects)
node tools/build-output.mjs
