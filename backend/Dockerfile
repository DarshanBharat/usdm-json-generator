FROM python:3.12-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY server.py cli_validate.py ./

ENV USDM_BACKEND_HOST=0.0.0.0
ENV USDM_BACKEND_PORT=8000
EXPOSE 8000

CMD ["python3", "server.py"]
