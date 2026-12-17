FROM python:3.10-slim

WORKDIR /app

# Copy requirements
COPY requirements.txt .

# Install dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy all files
COPY . .

# Hugging Face default port is 7860
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "7860"]
