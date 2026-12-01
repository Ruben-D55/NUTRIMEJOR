"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { platformRequest, recordList, type PlatformRecord } from "@/lib/platform-client";
import { CrudPageHeader } from "@/components/ui/crud-ui";
import { EmptyState, ErrorAlert, LoadingState, Modal } from "@/components/ui/workspace-ui";
import { useMembership } from "./use-membership";

const tabs = {foods:"Alimentos",recipes:"Recetas y preparaciones",recommendations:"Recomendaciones","education-resources":"Educación nutricional"};
type Tab = keyof typeof tabs;
type Nutrient = {code:string;name:string;unit:string};
const base = "/api/platform/catalogs/";

export function LibraryWorkspace({sport=false}:{sport?:boolean}) {
  const membership=useMembership();
  const [tab,setTab]=useState<Tab>(sport?"recipes":"foods"),[rows,setRows]=useState<PlatformRecord[]>([]),[foods,setFoods]=useState<PlatformRecord[]>([]);
  const [nutrients,setNutrients]=useState<Nutrient[]>([]),[query,setQuery]=useState(""),[loading,setLoading]=useState(false),[error,setError]=useState("");
  const [editing,setEditing]=useState<PlatformRecord|null|undefined>(),[detail,setDetail]=useState<PlatformRecord|null>(null),[saving,setSaving]=useState(false),[formError,setFormError]=useState("");
  const [values,setValues]=useState({name:"",category:"General",description:"",instructions:"",servings:"1",sourceName:"",sourceReference:"",content:"",storagePath:""});
  const [amounts,setAmounts]=useState<Record<string,string>>({});
  const [ingredients,setIngredients]=useState([{foodId:"",amountGrams:""}]);
  const load=useCallback(async()=>{setLoading(true);setError("");try{
    const [items,allFoods,definitions]=await Promise.all([platformRequest(base+tab),platformRequest(base+"foods"),platformRequest<Nutrient[]>(base+"nutrients")]);
    setRows(recordList(items).filter(r=>tab!=="recipes"||(String(r.category).startsWith("SPORT:")===sport)));setFoods(recordList(allFoods));setNutrients(definitions);
  }catch(e){setError(e instanceof Error?e.message:"No se pudo cargar la biblioteca.");}finally{setLoading(false);}},[tab,sport]);
  useEffect(()=>{if(membership.can(sport?"library.sport":"library.advanced")) void load();},[load,membership.loading]);
  async function open(row?:PlatformRecord) {
    setFormError("");
    try {
      const item=row && ["foods","recipes"].includes(tab) ? await platformRequest<PlatformRecord>(base+tab+"/"+row.id) : row;
      setValues({name:String(item?.name||item?.title||""),category:String(item?.category||"General"),description:String(item?.description||""),instructions:String(item?.instructions||""),servings:String(item?.servings||1),sourceName:String(item?.sourceName||""),sourceReference:String(item?.sourceReference||""),content:String(item?.content||""),storagePath:String(item?.storagePath||"")});
      setAmounts(Object.fromEntries(recordList(item?.nutrients).map(n=>[String(n.nutrientCode),String(n.amountPer100g)])));
      setIngredients(item ? recordList(item.ingredients).map(i=>({foodId:String(i.foodId),amountGrams:String(i.amountGrams)})) : [{foodId:"",amountGrams:""}]);
      if(sport&&!item)setValues(v=>({...v,category:"SPORT:PRE_ENTRENO"}));
      setEditing(item||null);
    }catch(e){setError(e instanceof Error?e.message:"No se pudo abrir el recurso.");}
  }
  async function view(row:PlatformRecord) {
    try{setDetail(["foods","recipes"].includes(tab)?await platformRequest<PlatformRecord>(base+tab+"/"+row.id):row);}
    catch(e){setError(e instanceof Error?e.message:"No se pudo abrir el recurso.");}
  }
  async function save(event:React.FormEvent) {
    event.preventDefault();setFormError("");setSaving(true);
    try{
      if(values.name.trim().length<2) throw new Error("Escribe un nombre de al menos dos caracteres.");
      const common={name:values.name.trim(),category:values.category,description:values.description};
      let body:unknown;
      if(tab==="foods") {
        const entries=Object.entries(amounts).filter(([,v])=>v!=="");
        if(entries.some(([,v])=>!Number.isFinite(Number(v))||Number(v)<0)) throw new Error("Los nutrientes deben ser números no negativos.");
        body={...common,sourceName:values.sourceName,sourceReference:values.sourceReference,nutrients:entries.map(([nutrientCode,value])=>({nutrientCode,amountPer100g:Number(value)}))};
      } else if(tab==="recipes") {
        if(ingredients.some(i=>!i.foodId||!Number.isFinite(Number(i.amountGrams))||Number(i.amountGrams)<=0)) throw new Error("Completa cada ingrediente y su cantidad en gramos.");
        body={...common,instructions:values.instructions,servings:Number(values.servings),ingredients:ingredients.map(i=>({foodId:i.foodId,amountGrams:Number(i.amountGrams)}))};
      } else if(tab==="recommendations") body={title:values.name,category:values.category,content:values.content};
      else {
        const url=new URL(values.storagePath);if(url.protocol!=="https:") throw new Error("El recurso educativo debe usar una dirección HTTPS.");
        body={title:values.name,description:values.description,resourceType:"guide",storagePath:url.href};
      }
      await platformRequest(base+tab+(editing?"/"+editing.id:""),{method:editing?"PUT":"POST",body:JSON.stringify(body)});
      setEditing(undefined);await load();
    }catch(e){setFormError(e instanceof Error?e.message:"No se pudo guardar.");}finally{setSaving(false);}
  }
  function field(key:keyof typeof values,label:string,multiline=false) {
    return <label>{label}{multiline?<textarea className="field" value={values[key]} onChange={e=>setValues({...values,[key]:e.target.value})}/>:<input className="field" value={values[key]} onChange={e=>setValues({...values,[key]:e.target.value})}/>}</label>;
  }
  if(membership.loading) return <LoadingState/>;
  if(membership.error) return <ErrorAlert message={membership.error}/>;
  if(!membership.can(sport?"library.sport":"library.advanced")) return <section className="card p-6"><h1 className="text-2xl font-bold">Biblioteca {sport?"Sport":"Pro"}</h1><p className="my-4">Activa la membresía para gestionar esta biblioteca.</p><Link className="primary-button" href="/membresia">Ver membresías</Link></section>;
  const filtered=rows.filter(row=>String(row.name||row.title).toLowerCase().includes(query.toLowerCase()));
  return <section><CrudPageHeader eyebrow={sport?"Biblioteca Sport":"Biblioteca Pro"} title={sport?"Preparaciones deportivas":"Recursos nutricionales"} description="Organiza el catálogo que alimenta tus menús y cálculos." action={<button className="primary-button" onClick={()=>void open()}>Nuevo recurso</button>}/>
    <nav className="my-5 flex flex-wrap gap-2" aria-label="Secciones de biblioteca">{Object.entries(sport?{recipes:"Preparaciones Sport"}:tabs).map(([key,label])=><button key={key} className={tab===key?"primary-button":"secondary-button"} aria-pressed={tab===key} onClick={()=>{setTab(key as Tab);setQuery("");setDetail(null);}}>{label}</button>)}<Link className="secondary-button" href={sport?"/biblioteca":"/planes"}>{sport?"Alimentos y nutrientes":"Menús guardados"}</Link></nav>
    <label>Buscar recurso<input className="field mb-5" value={query} onChange={e=>setQuery(e.target.value)}/></label>{error&&<ErrorAlert message={error}/>}
    {loading?<LoadingState/>:!filtered.length?<EmptyState title="Sin recursos" detail="Crea el primer recurso de esta sección."/>:<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{filtered.map(row=><article key={row.id} className="card p-5"><h2 className="font-semibold">{String(row.name||row.title)}</h2><p className="my-3 text-sm">{String(sport?row.category:row.description||row.category||"").replace("SPORT:","").replaceAll("_"," ")}</p><div className="flex gap-2"><button className="secondary-button" onClick={()=>void view(row)}>Ver recurso</button>{["foods","recipes"].includes(tab)&&<button className="secondary-button" onClick={()=>void open(row)}>Editar</button>}</div></article>)}</div>}
    {editing!==undefined&&<Modal title={editing?"Editar recurso":"Nuevo recurso"} description={tabs[tab]} onClose={()=>setEditing(undefined)}><form className="mt-5 grid gap-4" onSubmit={save}>{field("name","Nombre *")}{sport?<label>Categoría Sport<select className="field" value={values.category} onChange={e=>setValues({...values,category:e.target.value})}>{["PRE_ENTRENO","INTRA_ENTRENO","POST_ENTRENO","DESAYUNO","ALMUERZO","MERIENDA","CENA","SNACK_DEPORTIVO"].map(c=><option key={c} value={`SPORT:${c}`}>{c.replaceAll("_"," ")}</option>)}</select></label>:field("category","Categoría")}{field("description","Descripción",true)}
      {tab==="foods"&&<>{field("sourceName","Fuente de composición")}{field("sourceReference","Referencia de la fuente")}<fieldset><legend>Nutrientes por 100 g</legend><p className="text-sm text-slate-500">Deja vacío un dato desconocido. Cero significa que la fuente confirma su ausencia.</p><div className="grid gap-3 sm:grid-cols-2">{nutrients.map(n=><label key={n.code}>{n.name} ({n.unit})<input className="field" type="number" min="0" step="any" value={amounts[n.code]??""} onChange={e=>setAmounts({...amounts,[n.code]:e.target.value})}/></label>)}</div></fieldset></>}
      {tab==="recipes"&&<>{field("instructions","Preparación *",true)}{field("servings","Porciones *")}<fieldset className="grid gap-3"><legend>Ingredientes</legend>{ingredients.map((item,index)=><div key={index} className="grid grid-cols-2 gap-2"><label>Alimento<select className="field" value={item.foodId} onChange={e=>setIngredients(ingredients.map((v,i)=>i===index?{...v,foodId:e.target.value}:v))}><option value="">Selecciona</option>{foods.map(f=><option key={f.id} value={f.id}>{String(f.name)}</option>)}</select></label><label>Gramos<input className="field" type="number" min="0.01" step="any" value={item.amountGrams} onChange={e=>setIngredients(ingredients.map((v,i)=>i===index?{...v,amountGrams:e.target.value}:v))}/></label>{ingredients.length>1&&<button className="secondary-button" type="button" onClick={()=>setIngredients(ingredients.filter((_,i)=>i!==index))}>Quitar ingrediente</button>}</div>)}<button className="secondary-button" type="button" onClick={()=>setIngredients([...ingredients,{foodId:"",amountGrams:""}])}>Añadir ingrediente</button></fieldset></>}
      {tab==="recommendations"&&field("content","Contenido *",true)}{tab==="education-resources"&&field("storagePath","Enlace HTTPS del recurso *")}
      {formError&&<p role="alert" className="field-error">{formError}</p>}<button className="primary-button" disabled={saving}>{saving?"Guardando…":"Guardar recurso"}</button>
    </form></Modal>}
    {detail&&<Modal title={String(detail.name||detail.title)} description={String(detail.category||tabs[tab])} onClose={()=>setDetail(null)}><div className="mt-4 grid gap-3"><p className="whitespace-pre-wrap">{String(detail.content||detail.instructions||detail.description||"")}</p>
      {recordList(detail.nutrients).map(n=><p key={String(n.nutrientCode)}>{String(n.nutrientName||n.nutrientCode)}: {String(n.amountPer100g??n.amountPerServing)} {String(n.unit)} / {tab==="foods"?"100 g":"porción"}</p>)}
      {recordList(detail.ingredients).map(i=><p key={i.id}>{String((i.foodSnapshot as {name?:string})?.name||foods.find(f=>f.id===i.foodId)?.name||"Ingrediente")} · {String(i.amountGrams)} g</p>)}
      {Boolean(detail.sourceName)&&<p>Fuente: {String(detail.sourceName)} · {String(detail.sourceReference||"")}</p>}
      {typeof detail.storagePath==="string"&&detail.storagePath.startsWith("https://")&&<a className="primary-button" href={detail.storagePath} target="_blank" rel="noopener noreferrer">Abrir material educativo</a>}
    </div></Modal>}
  </section>;
}
