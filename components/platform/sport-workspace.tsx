"use client";
import Link from "next/link";
import { useState } from "react";
import { useMembership } from "./use-membership";
import { LoadingState,ErrorAlert } from "@/components/ui/workspace-ui";
import { SportAnthropometry } from "./sport-anthropometry";
import { SportPlanner } from "./sport-planner";
import { LibraryWorkspace } from "./library-workspace";
export function SportWorkspace(){
  const membership=useMembership(),[tab,setTab]=useState("anthro");
  if(membership.loading)return <LoadingState/>;
  if(membership.error)return <ErrorAlert message={membership.error}/>;
  const enabled=membership.can("measurements.sport")&&membership.can("planning.sport");
  return <section><div className="card border-l-4 border-l-violet-500 p-6"><p className="text-sm font-semibold text-violet-700">Membresía Sport</p><h1 className="mt-2 text-3xl font-bold">Nutrición deportiva</h1><p className="mt-2 text-slate-600">Evaluaciones, preparaciones y planificación alrededor del entrenamiento.</p>{!enabled&&<p className="mt-3">Puedes consultar tus registros guardados. <Link className="text-emerald-700 underline" href="/membresia">Activa Sport para crear o modificar.</Link></p>}</div>
    <nav aria-label="Módulo Sport" className="my-5 flex flex-wrap gap-3">{[["anthro","Antropometría"],["library","Biblioteca Sport"],["planning","Cálculos y menús"]].map(([key,label])=><button key={key} aria-pressed={tab===key} className={tab===key?"primary-button":"secondary-button"} onClick={()=>setTab(key)}>{label}</button>)}</nav>
    {tab==="anthro"&&<SportAnthropometry enabled={enabled}/>}{tab==="library"&&<LibraryWorkspace sport/>}{tab==="planning"&&<SportPlanner enabled={enabled}/>}
  </section>;
}
