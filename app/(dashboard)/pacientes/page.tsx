"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Activity, CalendarDays, Clock3, Edit3, Mail, MapPin, MoreVertical, Phone, Plus, Search, Target, Trash2, UserRound, X } from "lucide-react";
import { fullName } from "@/lib/patients";
import { usePatients } from "@/components/patients/patient-provider";
import { ConfirmDialog, EmptyState, ErrorAlert, LoadingState, Pagination, StatusBadge } from "@/components/ui/workspace-ui";

export default function PatientsPage() {
  const { patients, ready, error, remove } = usePatients();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [archiving, setArchiving] = useState<{ id: string; name: string } | null>(null);
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const normalizedQuery = query.trim().toLowerCase();
  const rows = patients.filter((patient) =>
    [fullName(patient), patient.preferredName, patient.document, patient.email, patient.city]
      .join(" ")
      .toLowerCase()
      .includes(normalizedQuery) && (status === "all" || patient.status === status),
  );
  const pageSize = 8, pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const visible = rows.slice((page - 1) * pageSize, page * pageSize);
  const selected = rows.find((patient) => patient.id === selectedId) || null;
  useEffect(() => setPage(1), [query, status]);
  async function archive() { if (!archiving) return; try { setBusy(true); setActionError(""); await remove(archiving.id); setArchiving(null); } catch (e) { setActionError(e instanceof Error ? e.message : "No se pudo archivar."); setArchiving(null); } finally { setBusy(false); } }

  return (
    <section>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">Pacientes</p>
          <h1 className="mt-2 font-display text-3xl font-bold">Mis pacientes</h1>
          <p className="mt-2 text-slate-500">Consulta y administra las fichas administrativas.</p>
        </div>
        <Link
          href="/pacientes/nuevo"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white"
        >
          <Plus className="h-4 w-4" />
          Nuevo paciente
        </Link>
      </div>

      {(error || actionError) && <ErrorAlert message={error || actionError}/>}

      <div className="card mt-6 overflow-hidden">
        <div className="grid gap-3 border-b p-5 dark:border-emerald-800 sm:grid-cols-[1fr_13rem]">
          <div className="relative max-w-md flex-1">
            <Search className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
            <label htmlFor="patient-search" className="sr-only">Buscar pacientes</label><input id="patient-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por nombre, documento, correo o ciudad"
              className="h-11 w-full rounded-xl border bg-transparent pl-11 pr-4"
            />
          </div>
          <label><span className="sr-only">Filtrar pacientes por estado</span><select className="field !mt-0" value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">Todos los estados</option><option value="Activo">Activos</option><option value="Inactivo">Inactivos</option></select></label>
        </div>

        {!ready ? <LoadingState label="Cargando pacientes…"/> : rows.length === 0 ? <EmptyState title="No se encontraron pacientes" detail={query || status !== "all" ? "Cambia la búsqueda o el filtro de estado." : "Crea la primera ficha administrativa para comenzar."}/> : <><div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-5">
          {visible.map((patient) => {
            const name = fullName(patient);
            const initials = `${patient.names?.[0] || ""}${patient.lastNames?.[0] || ""}`.toUpperCase() || "P";
            const photo = patient.photoPath && /^(https?:|data:|blob:)/.test(patient.photoPath) ? patient.photoPath : "";
            return <article key={patient.id} role="button" tabIndex={0} aria-pressed={selectedId === patient.id} onClick={() => setSelectedId(patient.id)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelectedId(patient.id); } }} className={`group relative cursor-pointer rounded-2xl border bg-white/70 p-4 text-center shadow-sm backdrop-blur-xl transition hover:-translate-y-1 hover:border-violet-300 hover:shadow-xl dark:bg-[#24112d]/60 ${selectedId === patient.id ? "border-violet-500 ring-2 ring-violet-300/60" : "border-violet-100/80 dark:border-violet-900"}`}>
              <div className="absolute right-3 top-3 text-slate-400"><MoreVertical className="h-5 w-5" /></div>
              <div className="relative mx-auto mt-2 h-28 w-28 overflow-hidden rounded-full border-4 border-white bg-gradient-to-br from-violet-200 via-violet-100 to-rose-100 shadow-lg dark:border-violet-900">
                {photo ? <img src={photo} alt={`Foto de ${name}`} className="h-full w-full object-cover" /> : <div className="grid h-full w-full place-items-center bg-gradient-to-br from-emerald-500 via-violet-500 to-rose-400 text-3xl font-extrabold text-white">{initials}</div>}
                <span className={`absolute bottom-1 right-1 h-4 w-4 rounded-full border-2 border-white ${patient.status === "Activo" ? "bg-emerald-500" : "bg-slate-400"}`} aria-label={patient.status} />
              </div>
              <h2 className="mt-4 min-h-10 line-clamp-2 text-base font-bold text-[#24112d] dark:text-white">{name}</h2>
              <p className="mt-1 truncate text-xs text-slate-500">{patient.objective || "Paciente registrado"}</p>
            </article>;
          })}
        </div><Pagination page={page} pages={pages} total={rows.length} onChange={setPage}/></>}
      </div>
      {selected && <div className="fixed inset-0 z-50 grid place-items-center bg-[#160b20]/75 p-4 backdrop-blur-md" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedId(null); }}><section className="glass-panel max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-3xl p-6 sm:p-8" role="dialog" aria-modal="true" aria-label={`Información de ${fullName(selected)}`}><div className="flex items-start justify-between gap-4"><div className="flex items-center gap-4"><div className="grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-emerald-500 via-violet-500 to-rose-400 text-2xl font-extrabold text-white shadow-lg">{`${selected.names?.[0] || ""}${selected.lastNames?.[0] || ""}`.toUpperCase()}</div><div><p className="text-xs font-bold uppercase tracking-widest text-violet-300">Ficha del paciente</p><h2 className="mt-1 font-display text-2xl font-bold">{fullName(selected)}</h2><StatusBadge value={selected.status}/></div></div><button className="icon-button" aria-label="Cerrar información del paciente" onClick={() => setSelectedId(null)}><X className="h-5 w-5" /></button></div><div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><Info icon={<CalendarDays/>} label="Fecha de nacimiento" value={selected.birthDate || "No registrada"}/><Info icon={<Phone/>} label="Teléfono" value={selected.phone || "No registrado"}/><Info icon={<Mail/>} label="Correo" value={selected.email || "No registrado"}/><Info icon={<MapPin/>} label="Ubicación" value={[selected.city, selected.country].filter(Boolean).join(", ") || "No registrada"}/></div><div className="mt-5 grid gap-3 rounded-2xl bg-violet-950/40 p-4 sm:grid-cols-2"><Info icon={<Target/>} label="Objetivo" value={selected.objective || "Sin definir"}/><Info icon={<UserRound/>} label="Documento" value={`${selected.documentType || "Documento"} ${selected.document || "—"}`}/></div><div className="mt-6 flex flex-wrap gap-3"><Link className="primary-button" href={`/pacientes/${selected.id}/atencion`}><Activity className="h-4 w-4"/>Atención integral</Link><Link className="secondary-button" href={`/pacientes/${selected.id}/historial`}><Clock3 className="h-4 w-4"/>Ver historial</Link><Link className="secondary-button" href={`/pacientes/${selected.id}/editar`}><Edit3 className="h-4 w-4"/>Editar ficha</Link><button className="danger-button" onClick={() => setArchiving({ id: selected.id, name: fullName(selected) })}><Trash2 className="h-4 w-4"/>Archivar</button></div></section></div>}
      {archiving && <ConfirmDialog title="Archivar paciente" detail={`La ficha de ${archiving.name} dejará de aparecer en la lista activa.`} confirmLabel="Archivar" busy={busy} onCancel={() => setArchiving(null)} onConfirm={() => void archive()}/>}
    </section>
  );
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <div className="rounded-2xl border border-white/60 bg-white/55 p-4 dark:border-violet-900 dark:bg-violet-950/30"><div className="flex items-center gap-2 text-violet-600">{icon}<span className="text-xs font-semibold uppercase tracking-wide">{label}</span></div><p className="mt-2 truncate text-sm font-semibold">{value}</p></div>;
}
