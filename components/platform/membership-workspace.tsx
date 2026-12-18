"use client";

import { useCallback, useEffect, useState } from "react";
import { Check } from "lucide-react";
import { ConfirmDialog, EmptyState, ErrorAlert, LoadingState, StatusBadge } from "@/components/ui/workspace-ui";
import { displayDate, platformRequest, recordList, type PlatformRecord } from "@/lib/platform-client";

type Choice = { type: "plan" | "cancel" | "reactivate"; code?: string; title: string; detail: string };
const benefits: Record<string, string[]> = {
  BASIC: ["Gestión de pacientes e historia clínica básica", "Datos personales, antecedentes, medicamentos y suplementos", "Estilo de vida y evaluación dietética básica", "Recordatorio de 24 horas y consultas", "Peso, talla, IMC y antropometría básica", "Requerimiento energético básico y macronutrientes", "Plan alimentario, menú básico y recomendaciones", "Historial de consultas y comparación inicial vs. actual", "Plantillas básicas, PDF básico y registro bioquímico"],
  PRO: ["Todo lo de BASIC", "Antropometría ampliada: pliegues, circunferencias, diámetros y composición corporal", "Bioquímica con referencias, historial, comparación y gráficos", "Requerimientos avanzados, fórmulas, macronutrientes, micronutrientes, adecuación, fibra y sodio", "Control automático del menú", "Biblioteca de alimentos, recetas, preparaciones, menús y educación nutricional", "Generador de menús, sustitución de alimentos y lista de compras", "Plantillas avanzadas, alertas, comparaciones y gráficos de evolución", "PDF profesional con diseño personalizado, logo, firma e informes", "Agenda, recordatorios y seguimientos"],
  SPORT: ["Todo lo de PRO", "Perfiles ISAK 1, 2 y 3 con sus medidas correspondientes", "Comparación, evolución, gráficos, evaluador e historial antropométrico", "Requerimientos deportivos, gasto energético, macronutrientes y cálculos por kg", "Hidratación, estrategias de entrenamiento y fórmulas configurables", "Bibliotecas PRE, INTRA y POST-ENTRENO, DESAYUNO, ALMUERZO, MERIENDA, CENA y SNACK DEPORTIVO", "Preparaciones propias del nutricionista", "Generador automático de combinaciones aleatorias", "Análisis de kcal, CHO, proteínas, grasas, fibra y otros nutrientes", "Validación de objetivos, propuestas alternativas y edición manual"],
};

const planPricing: Record<string, { amount: number; label: string; accent: string }> = {
  BASIC: { amount: 0, label: "Gratis", accent: "from-emerald-600 to-teal-500" },
  PRO: { amount: 250, label: "al mes", accent: "from-violet-700 to-fuchsia-500" },
  SPORT: { amount: 400, label: "al mes", accent: "from-[#24112d] to-rose-500" },
};

export function MembershipWorkspace() {
  const [plans, setPlans] = useState<PlatformRecord[]>([]);
  const [current, setCurrent] = useState<PlatformRecord | null>(null);
  const [features, setFeatures] = useState<PlatformRecord[]>([]);
  const [history, setHistory] = useState<PlatformRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [choice, setChoice] = useState<Choice | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true); setError("");
      const [plansData, currentData, entitlements, historyData] = await Promise.all([
        platformRequest("/api/platform/subscriptions/plans"),
        platformRequest<PlatformRecord>("/api/platform/subscriptions/subscriptions/current"),
        platformRequest("/api/platform/subscriptions/entitlements"),
        platformRequest("/api/platform/subscriptions/subscriptions/current/history"),
      ]);
      setPlans(recordList(plansData)); setCurrent(currentData);
      setFeatures(recordList((entitlements as Record<string, unknown>).features || entitlements));
      setHistory(recordList(historyData));
    } catch (e) { setError(e instanceof Error ? e.message : "No se pudo cargar la membresía."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function apply() {
    if (!choice) return;
    try {
      setSaving(true);
      const url = choice.type === "plan" ? "/api/platform/subscriptions/subscriptions/current" : `/api/platform/subscriptions/subscriptions/current/${choice.type}`;
      await platformRequest(url, { method: choice.type === "plan" ? "PUT" : "POST", body: JSON.stringify(choice.type === "plan" ? { planCode: choice.code } : choice.type === "cancel" ? { reason: "Solicitada desde el portal" } : {}) });
      setChoice(null); await load();
    } catch (e) { setError(e instanceof Error ? e.message : "No se pudo actualizar la membresía."); setChoice(null); }
    finally { setSaving(false); }
  }

  if (loading) return <LoadingState label="Cargando membresía…" />;

  return (
    <section>
      <header><p className="text-xs font-bold uppercase tracking-widest text-emerald-700">Suscripción</p><h1 className="mt-2 font-display text-3xl font-bold">Membresía</h1><p className="mt-2 text-slate-500">Consulta el plan, sus beneficios, funciones habilitadas y límites.</p></header>
      {error && <ErrorAlert message={error} onRetry={() => void load()} />}
      {current && <div className="card mt-6 flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm text-slate-500">Plan actual</p><div className="mt-1 flex items-center gap-3"><h2 className="font-display text-2xl font-bold">{String(current.planCode)}</h2><StatusBadge value={current.status} /></div><p className="mt-2 text-sm text-slate-500">{current.planCode === "BASIC" ? "Gratuita sin fecha de vencimiento" : `Periodo hasta ${displayDate(current.currentPeriodEndsAt)}`}</p></div>{current.status === "canceled" ? <button className="primary-button" onClick={() => setChoice({ type: "reactivate", title: "Reactivar membresía", detail: "Se reactivará el plan anterior con un nuevo periodo." })}>Reactivar</button> : <button className="danger-button" onClick={() => setChoice({ type: "cancel", title: "Cancelar membresía", detail: "Las funciones y cuotas del plan quedarán desactivadas al finalizar el periodo." })}>Cancelar plan</button>}</div>}
      <h2 className="mt-8 font-display text-2xl font-bold">Planes disponibles</h2>
      {!plans.length ? <EmptyState title="No hay planes" detail="El catálogo de membresías no está disponible." /> : <div className="mt-4 grid gap-5 lg:grid-cols-3">{plans.map((plan) => { const code = String(plan.code); const pricing = planPricing[code] || { amount: 0, label: "al mes", accent: "from-emerald-600 to-teal-500" }; const isCurrent = current?.planCode === code; return <article className={`card overflow-hidden p-0 ${isCurrent ? "ring-2 ring-violet-500" : ""}`} key={code}><div className={`bg-gradient-to-r ${pricing.accent} px-6 py-5 text-white`}><div className="flex items-start justify-between gap-3"><h3 className="font-display text-2xl font-bold">{String(plan.name || code)}</h3>{isCurrent && <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">Actual</span>}</div><p className="mt-4 text-sm text-white/80">{pricing.amount === 0 ? "Sin costo y sin fecha de vencimiento" : "Membresía mensual"}</p><div className="mt-1 flex items-end gap-2"><span className="text-4xl font-extrabold">S/ {pricing.amount}</span><span className="pb-1 text-sm text-white/80">{pricing.label}</span></div></div><div className="p-6"><p className="text-sm text-slate-500">{String(plan.description || "Funciones y cuotas adaptadas a tu práctica.")}</p><h4 className="mt-5 text-sm font-bold">Beneficios incluidos</h4><ul className="mt-2 grid gap-2">{(benefits[code] || []).map((benefit) => <li className="flex gap-2 text-sm text-slate-600 dark:text-slate-300" key={benefit}><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />{benefit}</li>)}</ul><button disabled={isCurrent} className={`${isCurrent ? "secondary-button" : "primary-button"} mt-5 w-full`} onClick={() => setChoice({ type: "plan", code, title: `Seleccionar ${String(plan.name || code)}`, detail: pricing.amount === 0 ? "Activarás el plan gratuito sin límite de tiempo." : `Seleccionarás la membresía por S/ ${pricing.amount} al mes.` })}><Check className="h-4 w-4" />{isCurrent ? "Plan actual" : "Seleccionar plan"}</button></div></article>; })}</div>}
      <div className="mt-8 grid gap-5 lg:grid-cols-2"><section className="card p-6"><h2 className="font-display text-xl font-bold">Funciones habilitadas y límites</h2>{!features.length ? <p className="mt-4 text-sm text-slate-500">Sin funciones registradas.</p> : <ul className="mt-4 grid gap-2">{features.map((feature, index) => <li className="flex items-center justify-between rounded-lg bg-slate-50 p-3 text-sm dark:bg-emerald-950" key={String(feature.code || index)}><span>{String(feature.name || feature.featureCode || feature.code)}</span><StatusBadge value={feature.enabled ? "active" : "inactive"} /></li>)}</ul>}</section><section className="card p-6"><h2 className="font-display text-xl font-bold">Historial</h2>{!history.length ? <p className="mt-4 text-sm text-slate-500">Sin cambios de membresía.</p> : <ol className="mt-4 grid gap-3">{history.slice(0, 8).map((item, index) => <li className="border-l-2 border-emerald-500 pl-3 text-sm" key={String(item.id || index)}><b>{String(item.newPlanCode || item.planCode || item.newStatus)}</b><span className="block text-slate-500">{displayDate(item.createdAt)}</span></li>)}</ol>}</section></div>
      {choice && <ConfirmDialog title={choice.title} detail={choice.detail} confirmLabel={choice.type === "cancel" ? "Cancelar plan" : "Confirmar cambio"} busy={saving} onCancel={() => setChoice(null)} onConfirm={() => void apply()} />}
    </section>
  );
}
