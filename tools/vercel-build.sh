#!/usr/bin/env bash
# Vercel build: generate the site (content from Sanity when SANITY_READ_TOKEN is set), build the
# Studio, and collect only the public files into public/. Source, tools and client documents
# never reach the output.
set -euo pipefail
cd "$(dirname "$0")/.."

# Vercel's Python is externally managed, so install the build's one dependency into a throwaway venv
python3 -m venv /tmp/build-venv
/tmp/build-venv/bin/pip install --quiet --disable-pip-version-check jinja2
/tmp/build-venv/bin/python tools/build/build.py

(cd studio && npm ci --no-audit --no-fund --loglevel=error && npx sanity build dist --yes)

rm -rf public && mkdir public
cp -r assets public/
# every generated page directory (the ones holding an index.html), plus the homepage
find . -mindepth 2 -name index.html -not -path './tools/*' -not -path './studio/*' -not -path './public/*' -not -path '*/node_modules/*' \
  -exec dirname {} \; | sort -u | while read -r d; do mkdir -p "public/$d" && cp "$d/index.html" "public/$d/"; done
cp index.html public/
cp -r studio/dist public/studio
# the Studio is part of the noindexed site too
sed -i 's#<head>#<head><meta name="robots" content="noindex, nofollow">#' public/studio/index.html

echo "public/: $(find public -name index.html | wc -l) pages"
