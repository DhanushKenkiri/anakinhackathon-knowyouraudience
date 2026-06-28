#!/usr/bin/env bash
# Deploy the knowyouraudience.ai backend to AWS Lambda (container image) with a streaming
# Function URL. Run from the repo root in AWS CloudShell (has Docker + auth) or
# any machine with Docker + AWS CLI configured.
#
#   ANAKIN_API_KEY=ask_xxx ./deploy/deploy-backend.sh
set -euo pipefail

REGION=${AWS_REGION:-us-east-1}
REPO=knowyouraudience-backend
FUNC=knowyouraudience-backend
ROLE=knowyouraudience-lambda-role
: "${ANAKIN_API_KEY:?set ANAKIN_API_KEY (ask_...)}"
ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
ECR=$ACCOUNT.dkr.ecr.$REGION.amazonaws.com

echo "==> Build + push image to ECR"
aws ecr describe-repositories --repository-names "$REPO" --region "$REGION" >/dev/null 2>&1 \
  || aws ecr create-repository --repository-name "$REPO" --region "$REGION" >/dev/null
aws ecr get-login-password --region "$REGION" | docker login --username AWS --password-stdin "$ECR"
docker build -f deploy/Dockerfile -t "$REPO:latest" .
docker tag "$REPO:latest" "$ECR/$REPO:latest"
docker push "$ECR/$REPO:latest"
IMG="$ECR/$REPO:latest"

echo "==> Ensure IAM role"
if ! aws iam get-role --role-name "$ROLE" >/dev/null 2>&1; then
  aws iam create-role --role-name "$ROLE" \
    --assume-role-policy-document file://deploy/trust-policy.json >/dev/null
  aws iam attach-role-policy --role-name "$ROLE" \
    --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole
  aws iam put-role-policy --role-name "$ROLE" --policy-name bedrock \
    --policy-document file://deploy/bedrock-policy.json
  sleep 12
fi
ROLE_ARN=$(aws iam get-role --role-name "$ROLE" --query Role.Arn --output text)

ENV_VARS="ANAKIN_API_KEY=$ANAKIN_API_KEY,SEARCH_PROVIDER=anakin,BEDROCK_MODEL=us.amazon.nova-pro-v1:0,BEDROCK_MODEL_FAST=us.amazon.nova-lite-v1:0,CORS_ORIGINS=*,AWS_LWA_INVOKE_MODE=response_stream"

echo "==> Create/update Lambda function"
if aws lambda get-function --function-name "$FUNC" --region "$REGION" >/dev/null 2>&1; then
  aws lambda update-function-code --function-name "$FUNC" --image-uri "$IMG" --region "$REGION" >/dev/null
  aws lambda wait function-updated --function-name "$FUNC" --region "$REGION"
  aws lambda update-function-configuration --function-name "$FUNC" --region "$REGION" \
    --timeout 180 --memory-size 1024 --environment "Variables={$ENV_VARS}" >/dev/null
else
  aws lambda create-function --function-name "$FUNC" --package-type Image \
    --code ImageUri="$IMG" --role "$ROLE_ARN" --region "$REGION" \
    --timeout 180 --memory-size 1024 --environment "Variables={$ENV_VARS}" >/dev/null
fi
aws lambda wait function-updated --function-name "$FUNC" --region "$REGION"

echo "==> Function URL (streaming + CORS)"
aws lambda create-function-url-config --function-name "$FUNC" --auth-type NONE \
  --invoke-mode RESPONSE_STREAM --region "$REGION" \
  --cors 'AllowOrigins=*,AllowMethods=*,AllowHeaders=*' >/dev/null 2>&1 \
  || aws lambda update-function-url-config --function-name "$FUNC" --auth-type NONE \
       --invoke-mode RESPONSE_STREAM --region "$REGION" \
       --cors 'AllowOrigins=*,AllowMethods=*,AllowHeaders=*' >/dev/null
aws lambda add-permission --function-name "$FUNC" --statement-id funcurl \
  --action lambda:InvokeFunctionUrl --principal '*' \
  --function-url-auth-type NONE --region "$REGION" >/dev/null 2>&1 || true

URL=$(aws lambda get-function-url-config --function-name "$FUNC" --region "$REGION" --query FunctionUrl --output text)
echo ""
echo "BACKEND URL: $URL"
echo "health: ${URL}health"
