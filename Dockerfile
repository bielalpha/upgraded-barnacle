FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy instrumentation files and application code
COPY logger.js ./
COPY console-instrumentation.js ./
COPY . .

# Set OpenTelemetry environment variables
export OTEL_EXPORTER_OTLP_ENDPOINT="http://localhost:4318"
export OTEL_SERVICE_NAME="meu-backend"
export NODE_OPTIONS="--require @opentelemetry/auto-instrumentations-node/register"

# Expose application port
EXPOSE 3000

# Start the application
CMD ["node", "index.ts"]
