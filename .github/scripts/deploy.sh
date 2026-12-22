#!/usr/bin/env bash
set -euo pipefail

: "${SITE_BUCKET:?}" "${CLOUDFRONT_DISTRIBUTION_ID:?}" "${SITE_URL:?}"
destination="s3://$SITE_BUCKET/"
options=(--no-follow-symlinks --only-show-errors)

# Keep older hashed assets available to browsers still using the previous HTML.
aws s3 cp out/_next/static/ "${destination}_next/static/" --recursive "${options[@]}" \
  --cache-control 'public,max-age=31536000,immutable'

options+=(--cache-control no-cache)
aws s3 cp out/ "$destination" --recursive "${options[@]}" --exclude '_next/static/*' --exclude '*.html'
aws s3 cp out/ "$destination" --recursive "${options[@]}" --exclude '*' --include '*.html' --exclude 'index.html'
aws s3 cp out/index.html "${destination}index.html" "${options[@]}"

invalidation=$(aws cloudfront create-invalidation --distribution-id "$CLOUDFRONT_DISTRIBUTION_ID" \
  --paths '/*' --query Invalidation.Id --output text)
aws cloudfront wait invalidation-completed --distribution-id "$CLOUDFRONT_DISTRIBUTION_ID" --id "$invalidation"
