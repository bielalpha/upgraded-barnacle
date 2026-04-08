import { NodeSDK } from "@opentelemetry/sdk-node"; //Inicializa tracing, metrics, logs e instrumentação automatica
import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node"; // instrumentação aumatica para as principais libs. http.express postgres..etc
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http"; // envia trace para o visualizador como signoz, grafana e datadog
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http"; // estrutura logs para esportar
import { resourceFromAttributes } from "@opentelemetry/resources"; // configura serviço e suas caracteristicas como nome, versao e ambiente
import { ATTR_SERVICE_NAME } from "@opentelemetry/semantic-conventions";
import { BatchLogRecordProcessor } from "@opentelemetry/sdk-logs";
import { WinstonInstrumentation } from "@opentelemetry/instrumentation-winston";

const resource = resourceFromAttributes({
  [ATTR_SERVICE_NAME]: process.env.OTEL_SERVICE_NAME || "my-express", // define nome do serviço que vai aparecer lá no signoz
});

const traceExporter = new OTLPTraceExporter({});
const logExporter = new OTLPLogExporter({});

const sdk = new NodeSDK({ // pipeline
  resource, // a fonte de dados do serviço
  traceExporter, // para onde vai
  logRecordProcessor: new BatchLogRecordProcessor(logExporter), // aqui eu envio um conjunto de logs em batch para melhorar performance
  instrumentations: [
    getNodeAutoInstrumentations({
      "@opentelemetry/instrumentation-fs": { // desativa o filesystem
        enabled: false,
      },
    }),
    new WinstonInstrumentation({ // faço a integração do Winston com o OpenTelemetry, onde permite correlacionar os logs e traces
      enabled: true,
    }),
  ],
});

sdk.start();

console.log("OpenTelemetry instrumentation initialized");
