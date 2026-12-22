#!/usr/bin/env bash
# Exercise the real publish script without contacting AWS.
set -euo pipefail
export SITE_BUCKET=test-site CLOUDFRONT_DISTRIBUTION_ID=test-distribution SITE_URL=https://example.com
export requests
requests=$(mktemp)
trap 'rm -f "$requests"' EXIT

aws() {
  echo "$*" >> "$requests"
  if [[ "$1 $2" == 'cloudfront create-invalidation' ]]; then echo test-id; fi
  if [[ "$3" == "${fail_on:-}" ]]; then return 1; fi
}
export -f aws

bash .github/scripts/deploy.sh
[[ $(wc -l < "$requests") -eq 6 ]]
sed -n '1p' "$requests" | grep -qF 's3 cp out/_next/static/ s3://test-site/_next/static/'
sed -n '2p' "$requests" | grep -qF -- "--exclude _next/static/* --exclude *.html"
sed -n '3p' "$requests" | grep -qF -- "--include *.html --exclude index.html"
sed -n '4p' "$requests" | grep -qF 's3 cp out/index.html s3://test-site/index.html'
sed -n '5p' "$requests" | grep -qF 'cloudfront create-invalidation --distribution-id test-distribution --paths /*'
sed -n '6p' "$requests" | grep -qF 'cloudfront wait invalidation-completed --distribution-id test-distribution --id test-id'

# If the hashed asset upload fails, no later requests may run.
: > "$requests"
if fail_on=out/_next/static/ bash .github/scripts/deploy.sh; then exit 1; fi
[[ $(wc -l < "$requests") -eq 1 ]]

# If the mutable file upload fails, the homepage and CloudFront must stay untouched.
: > "$requests"
if fail_on=out/ bash .github/scripts/deploy.sh; then exit 1; fi
[[ $(wc -l < "$requests") -eq 2 ]]
echo "Deployment order and failure handling passed"
