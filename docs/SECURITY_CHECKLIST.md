# Checklist de seguridad

Estado de los controles revisados el 8 de diciembre de 2026. Los controles marcados como **operativos** están implementados en el código; los de **despliegue** requieren configuración del entorno o del proveedor de base de datos.

| # | Control | Estado | Evidencia o siguiente acción |
|---:|---|---|---|
| 1 | Ocultar API keys | Operativo | Secretos sólo por variables de entorno; no se exponen en el cliente. |
| 2 | Eliminar secretos de Git | Operativo | `.env*`, claves y certificados están ignorados; CI incluye Trivy secret scanning. Si hubo una clave real en el historial, revocarla y rotarla. |
| 3 | Clave pública para DB | Despliegue | Usar TLS con validación de certificado y un gestor de claves; no guardar claves privadas en el repositorio. |
| 4 | Row-Level Security | Despliegue | Aplicar RLS nativo del motor elegido o filtros de organización en cada repositorio; las APIs ya exigen `organizationId` del JWT. |
| 5 | Encriptar datos sensibles | Parcial | Backups cifrados y conexiones configurables; habilitar cifrado en reposo/TDE y separar las claves en producción. |
| 6 | Forzar autenticación | Operativo | El proxy web devuelve 401 para APIs protegidas y el gateway valida JWT antes de reenviar. |
| 7 | Restringir acceso a registros | Operativo | Gateway con autorización por rol y servicios filtran por organización/paciente. |
| 8 | Bloquear manipulación de campos | Operativo | Zod valida cuerpos y los servicios derivan identidad, organización y rol desde el token. |
| 9 | Proteger session cookies | Operativo | Cookies `HttpOnly`, `SameSite`, `Secure` en producción, expiración corta y renovación rotatoria. |
| 10 | Hashear contraseñas | Operativo | bcrypt con coste 12 en Identity; nunca se almacenan contraseñas en texto plano. |
| 11 | Rate limiting | Operativo | Gateway limita IP/usuario y rutas sensibles; el BFF añade límites a login y registro. En producción, usar almacenamiento distribuido. |
| 12 | Protección contra bots | Parcial | Límites y auditoría activos; añadir WAF/CAPTCHA administrado si se publica a Internet. |
| 13 | Parametrizar queries | Operativo | Repositorios SQL usan parámetros `@...`; los nombres de tablas proceden de configuraciones internas. |
| 14 | Validar inputs | Operativo | Zod en servicios y validación adicional en las rutas de autenticación web. |
| 15 | Sanitizar contenido | Parcial | React escapa texto por defecto; validar HTML enriquecido con una lista permitida antes de almacenarlo. |
| 16 | Restringir archivos | Parcial | El gateway limita cuerpos; completar allowlist de MIME, extensión, tamaño y análisis antivirus en Documents. |
| 17 | Devolver datos necesarios | Operativo | Respuestas de login sólo devuelven el usuario y cookies; no se reenvían secretos al navegador. |
| 18 | Security headers | Operativo | `nosniff`, `X-Frame-Options`, Referrer Policy, Permissions Policy, COOP/CORP y HSTS en producción. |
| 19 | Forzar HTTPS | Despliegue | Terminar TLS en proxy/WAF, redirigir HTTP a HTTPS y marcar `DB_ENCRYPT=true`; localhost queda permitido sólo para desarrollo. |
| 20 | Escanear dependencias | Operativo | CI ejecuta `npm audit`, Dependency Review, Trivy y CodeQL. Corregir cualquier hallazgo HIGH/CRITICAL antes de publicar. |

## Reglas de producción

- Generar y rotar `SERVICE_API_KEY`, JWT y contraseñas desde un gestor de secretos.
- Mantener `EXPOSE_DEVELOPMENT_TOKENS=false` y `DB_TRUST_CERTIFICATE=false`.
- Ejecutar migraciones y políticas RLS como job controlado, no durante cada arranque.
- Configurar límites distribuidos (Redis/WAF) cuando haya más de una instancia web o gateway.
