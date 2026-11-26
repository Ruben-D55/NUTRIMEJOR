"use client";

import { useEffect, useState } from "react";
import { platformRequest, type PlatformRecord } from "@/lib/platform-client";

export type MealEntry = { meal: string; foodId: string; grams: string };
export const emptyEntry = (): MealEntry => ({ meal: "", foodId: "", grams: "" });

export function groupedMeals(entries: MealEntry[]) {
  const meals = new Map<string, MealEntry[]>();
  for (const entry of entries) {
    if (!entry.meal.trim() || !entry.foodId || !Number.isFinite(Number(entry.grams)) || Number(entry.grams) <= 0) {
      throw new Error("Indica la comida, el alimento y una cantidad mayor que cero en cada fila.");
    }
    const name = entry.meal.trim();
    meals.set(name, [...(meals.get(name) || []), entry]);
  }
  return [...meals.entries()];
}

export function MealEntries({ rows, change }: { rows: MealEntry[]; change: (rows: MealEntry[]) => void }) {
  const [foods, setFoods] = useState<PlatformRecord[]>([]);
  const [food, setFood] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    platformRequest<PlatformRecord[]>("/api/nutrition-foods").then(setFoods).catch(e => setError(e.message));
  }, []);
  function update(index: number, key: keyof MealEntry, value: string) {
    change(rows.map((row, i) => i === index ? { ...row, [key]: value } : row));
  }
  async function addFood() {
    setError(""); setSaving(true);
    try {
      const created = await platformRequest<PlatformRecord>("/api/nutrition-foods", { method: "POST",
        body: JSON.stringify({ name: food.trim(), category: "General" }) });
      setFoods(previous => [...previous, { ...created, name: food.trim() }]); setFood("");
    } catch (e) { setError(e instanceof Error ? e.message : "No se pudo registrar el alimento."); }
    finally { setSaving(false); }
  }
  return <fieldset className="grid gap-3"><legend className="font-semibold">Comidas y alimentos</legend>
    {rows.map((row, i) => <div key={i} className="grid gap-2 rounded-xl border p-3 sm:grid-cols-2">
      <label>Comida<input className="field" placeholder="Almuerzo" maxLength={80} value={row.meal} onChange={e => update(i, "meal", e.target.value)}/></label>
      <label>Alimento<select className="field" value={row.foodId} onChange={e => update(i, "foodId", e.target.value)}>
        <option value="">Selecciona</option>{foods.map(item => <option key={item.id} value={item.id}>{String(item.name)}</option>)}</select></label>
      <label>Cantidad (g)<input className="field" type="number" min="0.01" max="100000" step="any" value={row.grams} onChange={e => update(i, "grams", e.target.value)}/></label>
      {rows.length > 1 && <button type="button" className="secondary-button" onClick={() => change(rows.filter((_, j) => j !== i))}>Quitar fila</button>}
    </div>)}
    <button className="secondary-button" type="button" onClick={() => change([...rows, emptyEntry()])}>Añadir otra porción</button>
    <details><summary>Registrar un alimento en el catálogo</summary><label>Nombre del alimento<input className="field" value={food} onChange={e => setFood(e.target.value)}/></label>
      <button className="secondary-button" type="button" disabled={saving || food.trim().length < 2} onClick={addFood}>Guardar alimento</button></details>
    {error && <p role="alert">{error}</p>}
  </fieldset>;
}