# Runbook de producción

## Configuración obligatoria

1. Crear el dominio y terminar TLS en un proxy/WAF administrado. Redirigir HTTP a HTTPS y publicar únicamente el BFF/gateway.
2. Inyectar secretos desde KMS/Secret Manager; no copiar `.env` local, claves privadas ni contraseñas a imágenes o Git.
3. Usar `NODE_ENV=production`, `EXPOSE_DEVELOPMENT_TOKENS=false`, `RUN_MIGRATIONS_ON_STARTUP=false`, `DB_ENCRYPT=true` y orígenes HTTPS.
4. Ejecutar la comprobación antes del despliegue:

```powershell
node scripts/verify-production-config.mjs
```

5. Mantener SQL, RabbitMQ, Redis, almacenamiento y APIs internas en red privada. Usar cuentas de mínimo privilegio y certificados verificados.

## Observabilidad

Prometheus, Grafana, Loki, Tempo y Alertmanager ya están definidos en `observability/`. En producción se deben conectar a almacenamiento persistente y un receptor real de alertas. Validar errores, latencia p95/p99, saturación de pools, colas, circuit breakers, espacio de disco y fallos de backup.

## Carga autenticada

Usar un token temporal de pruebas y un endpoint no destructivo:

```powershell
$env:LOAD_TEST_TOKEN = "token-temporal"
$env:LOAD_TEST_URL = "https://api.example.com/health/ready"
$env:CONCURRENCY = 40
$env:REQUESTS = 1000
node scripts/smoke-authenticated-load.mjs
```

No registrar el token. Repetir con datos representativos en un entorno de staging antes de producción.

## Backups y restauración

```powershell
./scripts/backup-databases.ps1
./scripts/restore-drill.ps1 -BackupDirectory ./backups/AAAAMMDD-HHMMSS
```

El simulacro verifica manifiesto, HMAC, descifrado, `RESTORE VERIFYONLY` y `DBCC CHECKDB`. En el entorno real se debe ejecutar contra SQL administrado, restaurar también el almacenamiento de PDFs y registrar RPO/RTO, duración y evidencia sin exponer datos.
