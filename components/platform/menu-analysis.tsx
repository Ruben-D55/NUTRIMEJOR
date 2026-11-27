"use client";
import { recordList, type PlatformRecord } from "@/lib/platform-client";
const nutrientNames: Record<string,string> = {
  energy_kcal:"Energía", protein_g:"Proteínas", carbohydrate_g:"Carbohidratos", fat_g:"Grasas",
  fiber_g:"Fibra", sodium_mg:"Sodio", calcium_mg:"Calcio", iron_mg:"Hierro", potassium_mg:"Potasio",
  magnesium_mg:"Magnesio", zinc_mg:"Zinc", vitamin_c_mg:"Vitamina C", vitamin_d_ug:"Vitamina D",
  vitamin_b12_ug:"Vitamina B12", folate_ug:"Folato",
};

export function MenuAnalysis({days}:{days:PlatformRecord[]}) {
  const first=recordList((days[0]?.analysis as {adequacy?:unknown})?.adequacy);
  return <div className="my-4 grid gap-4">{days.map(day=>{
    const analysis=day.analysis as {adequacy?:unknown}|undefined;
    return <section className="rounded-xl border p-4" key={day.id}><h3 className="font-semibold">Adecuación · {String(day.label)}</h3>
      <p className="my-2 text-sm text-slate-500">Comparación con las metas indicadas por el profesional. Un dato incompleto no equivale a cero.</p>
      <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th>Nutriente</th><th>Aporte</th><th>Meta</th><th>Adecuación</th><th>Variación vs. primer día</th></tr></thead>
      <tbody>{recordList(analysis?.adequacy).map(item=>{
        const previous=first.find(n=>n.nutrientCode===item.nutrientCode),known=item.actual!=null&&item.complete!==false;
        return <tr key={String(item.nutrientCode)}><td className="py-2">{nutrientNames[String(item.nutrientCode)]||String(item.nutrientCode)}</td><td>{known?`${Number(item.actual).toFixed(2)} ${item.unit}`:"Datos incompletos"}</td><td>{Number(item.target).toFixed(2)} {String(item.unit)}</td>
          <td>{known&&item.percentage!=null?`${Number(item.percentage).toFixed(1)}%`:"—"}</td><td>{known&&previous?.actual!=null&&previous?.complete!==false?`${(Number(item.actual)-Number(previous.actual)).toFixed(2)} ${item.unit}`:"—"}</td></tr>;
      })}</tbody></table></div>
    </section>;
  })}</div>;
}
