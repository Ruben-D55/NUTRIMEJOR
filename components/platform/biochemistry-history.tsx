"use client";

import { EvolutionChart } from "@/components/charts/evolution-chart";
import { displayDate, recordList, type PlatformRecord } from "@/lib/platform-client";

export function BiochemistryHistory({sessions}:{sessions:PlatformRecord[]}) {
  const groups = new Map<string, {date:string; value:number; low:number|null; high:number|null}[]>();
  for (const session of sessions) for (const panel of recordList(session.labPanels)) for (const result of recordList(panel.results)) {
    const key = `${String(result.parameter).trim()} (${result.unit})`;
    groups.set(key, [...(groups.get(key)||[]), {date:String(panel.sampleDate),value:Number(result.result),
      low:result.referenceLow == null ? null : Number(result.referenceLow),high:result.referenceHigh == null ? null : Number(result.referenceHigh)}]);
  }
  return <div className="mt-5 grid gap-5 xl:grid-cols-2">{[...groups].map(([name,entries])=>{
    const values = entries.sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));
    const initial=values[0], latest=values[values.length-1], difference=latest.value-initial.value;
    return <section className="card p-5" key={name}><h3 className="font-semibold">{name}</h3>
      <p className="my-2 text-sm">Inicial: {initial.value} · Actual: {latest.value} · Variación: {difference.toFixed(2)}
        {initial.value !== 0 && ` (${(difference/initial.value*100).toFixed(1)}%)`}</p>
      <EvolutionChart title={`Evolución de ${name}`} unit={name} series={[{label:name,color:"#047857",points:values.map(v=>({date:v.date,value:v.value}))}]}/>
      <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th>Fecha</th><th>Resultado</th><th>Referencia</th><th>Estado</th></tr></thead>
        <tbody>{values.map((v,i)=><tr key={i}><td className="py-2">{displayDate(v.date)}</td><td>{v.value}</td><td>{v.low ?? "—"} a {v.high ?? "—"}</td>
          <td>{v.low !== null && v.value < v.low ? "Bajo la referencia" : v.high !== null && v.value > v.high ? "Sobre la referencia" : v.low === null && v.high === null ? "Sin referencia" : "Dentro de referencia"}</td></tr>)}</tbody>
      </table></div>
    </section>;
  })}</div>;
}
