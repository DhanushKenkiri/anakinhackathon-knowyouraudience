# knowyouraudience.ai backend on AWS Lambda via the Lambda Web Adapter.
# A plain Python base (no RIC) + the LWA extension bridges Lambda <-> the FastAPI
# web server, and AWS_LWA_INVOKE_MODE=response_stream enables SSE over a
# Function URL in streaming mode. Build context = repo root.
FROM public.ecr.aws/docker/library/python:3.12-slim

# Lambda Web Adapter (extension) — enables Function URL response streaming for SSE.
COPY --from=public.ecr.aws/awsguru/aws-lambda-adapter:0.9.1 /lambda-adapter /opt/extensions/lambda-adapter

ENV AWS_LWA_INVOKE_MODE=response_stream \
    PORT=8000 \
    AWS_LWA_PORT=8000 \
    PYTHONUNBUFFERED=1

WORKDIR /var/task
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/app ./app

CMD ["python", "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
