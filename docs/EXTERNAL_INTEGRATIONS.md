# Integraciones externas

## Notificaciones

`notifications-api` usa un contrato HTTP común para correo, WhatsApp, SMS y push. Cada proveedor se activa por separado con URL, secreto y bandera `*_ENABLED`. Si un canal no está configurado, el trabajo falla de forma auditable y sigue el flujo de reintentos/dead-letter; no se simula una entrega exitosa.

Variables principales:

- `EMAIL_API_URL`, `EMAIL_API_KEY`, `EMAIL_FROM`
- `WHATSAPP_ENABLED`, `WHATSAPP_API_URL`, `WHATSAPP_API_KEY`
- `SMS_ENABLED`, `SMS_API_URL`, `SMS_API_KEY`, `SMS_FROM`
- `PUSH_ENABLED`, `PUSH_API_URL`, `PUSH_API_KEY`

Los payloads se limitan a destinatario, asunto/título y cuerpo. Las claves se inyectan desde el gestor de secretos y nunca se registran.

## Documentos PDF

El adaptador actual usa almacenamiento local para desarrollo y conserva hash SHA-256 y autorización temporal. Para producción se debe conectar un adaptador de objetos administrado o S3-compatible, mantener el bucket privado, usar cifrado administrado, versionado y URLs firmadas de corta duración. La restauración debe incluir SQL y objetos PDF.

La plataforma concreta (AWS S3, Azure Blob, GCS o equivalente) debe elegirse antes de implementar el cliente firmado, porque cambia la autenticación, retención y política de costos.
