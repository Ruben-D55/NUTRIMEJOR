import process from "node:process";

const errors = [];
const required = ["SERVICE_API_KEY", "BACKUP_ENCRYPTION_KEY", "IDENTITY_DB_PASSWORD", "PATIENTS_DB_PASSWORD", "CATALOGS_DB_PASSWORD", "PLATFORM_DB_PASSWORD", "RABBITMQ_PASSWORD"];
for (const name of required) if (!process.env[name] || process.env[name].length < 16) errors.push(`${name} debe venir del gestor de secretos y tener al menos 16 caracteres.`);
if (process.env.NODE_ENV !== "production") errors.push("NODE_ENV debe ser production.");
if (process.env.EXPOSE_DEVELOPMENT_TOKENS !== "false") errors.push("EXPOSE_DEVELOPMENT_TOKENS debe ser false.");
if (process.env.RUN_MIGRATIONS_ON_STARTUP !== "false") errors.push("RUN_MIGRATIONS_ON_STARTUP debe ser false; las migraciones se ejecutan como Job.");
if (process.env.DB_ENCRYPT !== "true") errors.push("DB_ENCRYPT debe ser true.");
if (!String(process.env.NEXT_PUBLIC_APP_URL || "").startsWith("https://")) errors.push("NEXT_PUBLIC_APP_URL debe usar HTTPS.");
const origins = String(process.env.CORS_ALLOWED_ORIGINS || "").split(",").map((value) => value.trim()).filter(Boolean);
if (!origins.length || origins.some((origin) => !origin.startsWith("https://"))) errors.push("CORS_ALLOWED_ORIGINS solo puede contener orígenes HTTPS.");
if (!process.env.BACKUP_ENCRYPTION_KEY || process.env.BACKUP_ENCRYPTION_KEY.length < 32) errors.push("BACKUP_ENCRYPTION_KEY no tiene longitud suficiente.");
if (errors.length) {
  console.error(errors.map((error) => `- ${error}`).join("\n"));
  process.exit(1);
}
console.log("Configuración de producción válida: HTTPS, secretos, migraciones separadas y cifrado activados.");
