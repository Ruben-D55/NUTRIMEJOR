function integer(value, fallback) {
  const parsed = Number(value);
  return Number.isInteger(parsed) ? parsed : fallback;
}

export const config = {
  serviceName: "notifications-api",
  port: integer(process.env.PORT, 4010),
  serviceKey: process.env.SERVICE_API_KEY || "",
  identityUrl: process.env.IDENTITY_API_URL || "http://localhost:4001",
  identityTimeoutMs: integer(process.env.IDENTITY_TIMEOUT_MS, 3000),
  migration: "001_notifications.sql",
  resourcePath: "/v1/notifications",
  table: "NotificationJobs",
  idColumn: "IdNotification",
  eventPrefix: "notifications",
  rabbitmqUrl: process.env.RABBITMQ_URL || "",
  subscriptionsUrl: process.env.SUBSCRIPTIONS_API_URL || "http://localhost:4004",
  subscriptionsTimeoutMs: integer(process.env.SUBSCRIPTIONS_TIMEOUT_MS, 3000),
  delivery: {
    emailApiUrl: process.env.EMAIL_API_URL || "",
    emailApiKey: process.env.EMAIL_API_KEY || "",
    emailFrom: process.env.EMAIL_FROM || "NUTRIMEJOR <notificaciones@localhost>",
    whatsappApiUrl: process.env.WHATSAPP_API_URL || "",
    whatsappApiKey: process.env.WHATSAPP_API_KEY || "",
    whatsappEnabled: process.env.WHATSAPP_ENABLED === "true",
    smsApiUrl: process.env.SMS_API_URL || "",
    smsApiKey: process.env.SMS_API_KEY || "",
    smsFrom: process.env.SMS_FROM || "NUTRIMEJOR",
    smsEnabled: process.env.SMS_ENABLED === "true",
    pushApiUrl: process.env.PUSH_API_URL || "",
    pushApiKey: process.env.PUSH_API_KEY || "",
    pushEnabled: process.env.PUSH_ENABLED === "true",
  },
  db: {
    server: process.env.DB_SERVER || "localhost",
    port: integer(process.env.DB_PORT, 14334),
    database: process.env.DB_NAME || "NutrimejorNotifications",
    user: process.env.DB_USER || "sa",
    password: process.env.DB_PASSWORD || "",
    encrypt: process.env.DB_ENCRYPT === "true",
    trustServerCertificate: process.env.DB_TRUST_CERTIFICATE !== "false",
    pool: { max: integer(process.env.DB_POOL_MAX, 8), min: 0, idleTimeoutMillis: 30000 },
  },
};

if (!/^[A-Za-z0-9_]+$/.test(config.db.database)) throw new Error("DB_NAME inválido.");
if (process.env.NODE_ENV === "production" && config.db.password.length < 16) throw new Error("DB_PASSWORD debe configurarse fuera del código.");
if (process.env.NODE_ENV === "production" && config.serviceKey.length < 32) {
  throw new Error("SERVICE_API_KEY debe tener al menos 32 caracteres.");
}
