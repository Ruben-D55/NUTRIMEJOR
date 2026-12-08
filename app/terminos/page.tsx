import Link from "next/link";

const sections = [
  ["1. Aceptación del usuario", "Al crear una cuenta o utilizar NUTRIMEJOR aceptas estos términos, la Política de privacidad y las reglas de tu organización. Si no estás de acuerdo, no debes crear la cuenta ni utilizar el servicio."],
  ["2. Tu cuenta y seguridad", "Debes proporcionar información correcta, mantener protegidas tus credenciales y avisar de inmediato si sospechas un acceso no autorizado. Tu cuenta es personal y no debes compartirla, prestar acceso ni permitir que otra persona opere con tu identidad."],
  ["3. Uso profesional", "NUTRIMEJOR es una herramienta de gestión para profesionales y organizaciones de nutrición. No sustituye el criterio profesional, la evaluación clínica, el consentimiento informado ni la atención de emergencia. El profesional debe revisar y aprobar la información, los cálculos, los planes y los documentos antes de utilizarlos."],
  ["4. Responsabilidad del usuario", "Debes utilizar solo datos y documentos para los que tengas autorización. Si eres profesional, debes revisar la información antes de usarla y respetar las instrucciones, permisos y políticas de tu organización. Si eres paciente, solo puedes consultar tu propia información."],
  ["5. Funciones y membresías", "Las funciones dependen del plan contratado. BASIC es gratuito y puede permanecer activo sin límite de tiempo. PRO y SPORT son planes mensuales de pago, sujetos a la confirmación del proveedor de cobro cuando este se conecte. Las cuotas y derechos se aplican en el servidor, no solo en la interfaz."],
  ["6. Uso permitido", "Puedes utilizar la plataforma para la gestión nutricional autorizada de tu organización. No puedes intentar acceder a otra organización, evadir permisos o cuotas, introducir código malicioso, usar datos de terceros sin autorización, revender el servicio sin permiso ni utilizarlo para actividades ilegales."],
  ["7. Contenido y documentos", "La organización conserva la responsabilidad sobre los datos, textos, imágenes y documentos que carga o genera. Concedes únicamente las autorizaciones técnicas necesarias para operar el servicio. No adquirimos la propiedad de tu contenido por el hecho de alojarlo."],
  ["8. Disponibilidad y cambios", "Trabajamos para mantener el servicio disponible, pero pueden existir mantenimientos, errores o interrupciones de dependencias. Podemos actualizar funciones y estos términos; publicaremos la versión vigente y su fecha. Los cambios materiales se comunicarán por los canales disponibles."],
  ["9. Suspensión y terminación", "Podemos limitar o suspender una cuenta cuando exista riesgo de seguridad, incumplimiento, uso ilegal o falta de pago del plan correspondiente. La organización puede cancelar su cuenta. La eliminación, exportación y conservación de datos se gestionan según el acuerdo y la Política de privacidad."],
  ["10. Contacto y ley aplicable", "La entidad responsable, jurisdicción, precios, impuestos, proveedor de cobro y canal formal de soporte deben definirse en el contrato de servicio de la organización. Hasta que se completen esos datos, utiliza el canal de soporte de tu organización para consultas o incidencias."],
] as const;

export const metadata = { title: "Términos y condiciones de uso · NUTRIMEJOR" };

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-5 py-10 text-slate-800 dark:bg-emerald-950 dark:text-emerald-50 sm:px-8">
      <article className="mx-auto max-w-4xl rounded-3xl bg-white p-7 shadow-sm dark:bg-emerald-900 sm:p-12">
        <Link href="/login" className="text-sm font-semibold text-emerald-700 dark:text-lime-200">← Volver al acceso</Link>
        <p className="mt-10 text-xs font-bold uppercase tracking-[0.2em] text-emerald-700 dark:text-lime-200">NUTRIMEJOR</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight">Términos y condiciones de uso</h1>
        <p className="mt-4 text-sm text-slate-500 dark:text-emerald-100">Versión 1.0 · Última actualización: 8 de diciembre de 2026</p>
        <p className="mt-7 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
          Este texto es una base operativa del producto. Antes de producción debe completarse con la entidad legal, jurisdicción, precios, impuestos, proveedor de cobro y canal formal de soporte.
        </p>
        <div className="mt-10 space-y-9">
          {sections.map(([title, body]) => <section key={title}><h2 className="font-display text-xl font-bold">{title}</h2><p className="mt-3 leading-7 text-slate-600 dark:text-emerald-100">{body}</p></section>)}
        </div>
        <p className="mt-10 border-t pt-6 text-sm text-slate-500 dark:border-emerald-700 dark:text-emerald-100"><Link href="/privacidad" className="font-semibold text-emerald-700 dark:text-lime-200">Leer la Política de privacidad</Link></p>
      </article>
    </main>
  );
}
