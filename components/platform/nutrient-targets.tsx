"use client";
import { useEffect, useState } from "react";
import { platformRequest } from "@/lib/platform-client";

export type Target = {nutrientCode:string;targetAmount:number;unit:string};
export function NutrientTargets({value,onChange}:{value:Target[];onChange:(value:Target[])=>void}) {
  const [nutrients,setNutrients]=useState<{code:string;name:string;unit:string}[]>([]),[error,setError]=useState("");
  useEffect(()=>{platformRequest<typeof nutrients>("/api/platform/catalogs/nutrients").then(rows=>setNutrients(rows.filter(n=>!["energy_kcal","protein_g","carbohydrate_g","fat_g"].includes(n.code)))).catch(e=>setError(e.message));},[]);
  return <fieldset><legend className="font-semibold">Metas de fibra, sodio y micronutrientes</legend><p className="my-2 text-sm text-slate-500">Ingresa las metas que correspondan a la evaluación del paciente.</p>
    <div className="grid gap-3 sm:grid-cols-2">{nutrients.map(n=><label key={n.code}>{n.name} objetivo ({n.unit})<input className="field" type="number" min="0.001" step="any" value={value.find(v=>v.nutrientCode===n.code)?.targetAmount??""} onChange={e=>onChange([...value.filter(v=>v.nutrientCode!==n.code),...(e.target.value!==""?[{nutrientCode:n.code,targetAmount:Number(e.target.value),unit:n.unit}]:[])])}/></label>)}</div>{error&&<p role="alert">{error}</p>}
  </fieldset>;
}
