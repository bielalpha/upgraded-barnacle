// IMPORTANT: Import instrumentation first before any other imports
import "./instrumentation.js";
import express from "express";
import logger from "./logger.js";

const app = express();

// Add JSON body parser middleware
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  logger.info(`Incoming request: ${req.method} ${req.path}`, {
    method: req.method,
    path: req.path,
    ip: req.ip,
    userAgent: req.get("user-agent"),
  });
  next();
});

app.get("/", (req, res) => {
  logger.info("Root endpoint accessed");
  return res.json({ msg: "Hey There" });
});

// Example endpoint with different log levels
app.get("/api/health", (req, res) => {
  logger.debug("Health check endpoint called");
  return res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

app.get("/api/error", (req, res) => {
  logger.error("Error endpoint accessed - simulating an error", {
    endpoint: "/api/error",
    errorType: "simulation",
  });
  return res.status(500).json({ error: "Something went wrong!" });
});

app.get("/api/test-logs", async (req, res) => {
  logger.info("Teste de logs iniciado");

  logger.debug("Debugando fluxo", {
    step: 1,
  });

  logger.info("Usuário simulado", {
    userId: "user-1",
    email: "user@test.com",
  });

  logger.warn("Possível problema detectado", {
    memoryUsage: process.memoryUsage().heapUsed,
  });

  try {
    throw new Error("Erro simulado");
  } catch (err) {
    logger.error("Erro capturado", {
      message: err.message,
      stack: err.stack,
    });
  }

  const start = Date.now();
  await new Promise((r) => setTimeout(r, 800));

  logger.info("Tempo de execução", {
    duration: Date.now() - start,
  });

  res.json({ message: "Logs gerados com sucesso" });
});

app.listen(9000, () => {
  logger.info("Server is running on port 9000", {
    port: 9000,
    environment: process.env.NODE_ENV || "development",
    serviceName: process.env.OTEL_SERVICE_NAME || "my-express",
  });
});