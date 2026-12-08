import Link from "next/link";

const sections = [
  ["1. Quién administra los datos", "La organización profesional que utiliza NUTRIMEJOR decide para qué se tratan los datos de sus pacientes. NUTRIMEJOR proporciona la plataforma y actúa como proveedor tecnológico según el acuerdo aplicable. Para solicitudes sobre un expediente, contacta primero a la organización o profesional que lo gestiona."],
  ["2. Datos que podemos tratar", "Podemos tratar datos de cuenta y acceso (nombre, correo, organización y registros de sesión), datos administrativos del paciente (identificación, contacto, fecha de nacimiento y objetivo), información clínica y nutricional introducida por profesionales, consentimientos, documentos generados, preferencias de notificación y datos técnicos necesarios para seguridad, auditoría y soporte."],
  ["3. Para qué se utilizan", "Los datos se utilizan para prestar la gestión nutricional, mantener cuentas y permisos, organizar pacientes y citas, generar evaluaciones, planes y documentos, enviar comunicaciones configuradas por la organización, prevenir accesos indebidos, mantener trazabilidad y mejorar la seguridad del servicio."],
  ["4. Información clínica y de salud", "Los datos de salud requieren una base legal válida y medidas reforzadas. La organización y el profesional que registran la información deben obtener los consentimientos y autorizaciones que correspondan, especialmente cuando atienden a menores o personas representadas. NUTRIMEJOR no utiliza estos datos para publicidad personalizada."],
  ["5. Acceso y divulgación", "El acceso se limita por organización, rol y paciente. Podemos utilizar proveedores de infraestructura, almacenamiento, mensajería y monitoreo que actúan bajo instrucciones y controles de seguridad. No vendemos datos personales. Podemos comunicar información cuando una obligación legal válida lo exija o para proteger la plataforma y a sus usuarios."],
  ["6. Conservación y eliminación", "Conservamos la información mientras la organización mantenga la cuenta y durante los plazos necesarios para obligaciones legales, seguridad, auditoría y defensa de derechos. El borrado de pacientes es lógico para preservar la trazabilidad. Las copias de respaldo se conservan según la política operativa de protección de datos y se eliminan al finalizar su periodo de retención."],
  ["7. Seguridad", "Aplicamos separación por organización, control de acceso por roles, sesiones con renovación, firmas entre servicios, cifrado de respaldos, auditoría de accesos y límites contra abuso. Ninguna transmisión o almacenamiento puede garantizar riesgo cero; notificaremos incidentes conforme a las obligaciones aplicables."],
  ["8. Derechos", "Según la normativa aplicable, puedes solicitar acceso, corrección, eliminación, limitación, oposición o copia de tus datos, y retirar un consentimiento cuando corresponda. Presenta la solicitud a la organización que administra tu atención; podremos pedir información para verificar la identidad y evitar revelar datos a otra persona."],
  ["9. Cookies y tecnologías similares", "La plataforma utiliza cookies esenciales para mantener la sesión, renovar el acceso y proteger solicitudes. No usamos cookies publicitarias ni perfiles de seguimiento de terceros en el flujo principal."],
  ["10. Cambios y contacto", "Podemos actualizar esta política cuando cambien la plataforma, la normativa o nuestras prácticas. Publicaremos la versión vigente con su fecha de actualización. Para consultas, solicitudes o incidentes, utiliza el canal de soporte de tu organización y conserva la fecha y descripción de tu solicitud."],
] as const;

export const metadata = { title: "Política de privacidad · NUTRIMEJOR" };

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-800 dark:bg-emerald-950 dark:text-emerald-50 sm:px-8">
      <article className="mx-auto max-w-4xl rounded-3xl bg-white p-7 shadow-sm dark:bg-emerald-900 sm:p-12">
        <Link href="/login" className="text-sm font-semibold text-emerald-700 dark:text-lime-200">← Volver al acceso</Link>
        <p className="mt-10 text-xs font-bold uppercase tracking-[0.2em] text-emerald-700 dark:text-lime-200">NUTRIMEJOR</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight">Política de privacidad</h1>
        <p className="mt-4 text-sm text-slate-500 dark:text-emerald-100">Versión 1.0 · Última actualización: 8 de diciembre de 2026</p>
        <p className="mt-7 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
          Esta política describe el funcionamiento de privacidad de la plataforma. La organización que presta la atención debe complementarla con su responsable legal, jurisdicción, bases legales y canales de contacto.
        </p>
        <div className="mt-10 space-y-9">
          {sections.map(([title, body]) => <section key={title}><h2 className="font-display text-xl font-bold">{title}</h2><p className="mt-3 leading-7 text-slate-600 dark:text-emerald-100">{body}</p></section>)}
        </div>
      </article>
    </main>
  );
}
