#!/usr/bin/env bash
# Deploy the knowyouraudience.ai frontend as a static Next.js export to S3 + CloudFront.
# Run from the repo root after the backend is deployed.
#
#   NEXT_PUBLIC_API_URL=<lambda-function-url> ./deploy/deploy-frontend.sh
#
# Requires next.config to use static export (output: "export"); the build emits
# ./frontend/out. CloudFront gives HTTPS + a global CDN; idle cost ~= $0.
set -euo pipefail

REGION=${AWS_REGION:-us-east-1}
BUCKET=${BUCKET:-knowyouraudience-frontend-$(aws sts get-caller-identity --query Account --output text)}
: "${NEXT_PUBLIC_API_URL:?set NEXT_PUBLIC_API_URL to the backend Function URL}"

echo "==> Build static export"
cd frontend
echo "NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL" > .env.production
npm ci
npm run build           # with output:"export" -> ./out
cd ..

echo "==> Sync to S3"
aws s3api create-bucket --bucket "$BUCKET" --region "$REGION" \
  $( [ "$REGION" = us-east-1 ] || echo --create-bucket-configuration LocationConstraint=$REGION ) 2>/dev/null || true
aws s3 sync frontend/out "s3://$BUCKET" --delete

echo ""
echo "Bucket: s3://$BUCKET"
echo "Next: create a CloudFront distribution with this bucket as origin (OAC) for HTTPS."
echo "  (AWS Console -> CloudFront -> Create distribution -> S3 origin -> default root object index.html)"
