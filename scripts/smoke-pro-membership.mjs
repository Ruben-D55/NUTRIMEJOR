import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";

const base=process.env.GATEWAY_API_URL||"http://127.0.0.1:4080";
let token;
async function api(path,method="GET",body,status) {
  const response=await fetch(`${base}/api/v1/${path}`,{method,headers:{"content-type":"application/json",...(token?{authorization:`Bearer ${token}`}:{})},body:body?JSON.stringify(body):undefined});
  const data=await response.json();
  if(status!==undefined) assert.equal(response.status,status,JSON.stringify(data));
  else assert.ok(response.ok,`${path}: ${response.status} ${JSON.stringify(data)}`);
  return data;
}
const account=await api("identity/users","POST",{name:"Pro integración",email:`pro-full-${Date.now()}@example.test`,password:"Password123!"});
token=account.accessToken;
const patient=await api("patients","POST",{names:"Paciente",lastNames:"De prueba Pro",status:"Activo"});
const lab={patientId:patient.id,title:"Bioquímica de prueba",labPanels:[{name:"Laboratorio de prueba",sampleDate:new Date().toISOString(),results:[{parameter:"Parámetro de prueba",result:12,unit:"mg/L",referenceLow:2,referenceHigh:10}]}]};
await api("measurements/measurement-sessions","POST",lab,403);
await api("catalogs/recommendations","POST",{title:"Recurso de prueba",category:"General",content:"Contenido de ejemplo"},403);
await api("documents/templates","POST",{name:"Firma",documentType:"progress_report",definition:{signerName:"Firma de prueba"}},403);
await api("subscriptions/subscriptions/current","PUT",{planCode:"PRO"});
const entitlements=await api("subscriptions/entitlements");
for(const code of ["clinical.basic","measurements.advanced","biochemistry.advanced","nutrition.advanced","library.advanced","planning.shopping","planning.substitutions","documents.professional","notifications.automation","scheduling.followup"]) {
  assert.ok(entitlements.features.some(f=>f.code===code&&f.enabled),code);
}
assert.equal(entitlements.features.find(f=>f.code==="patients.active").quota,500);
const session=await api("measurements/measurement-sessions","POST",{...lab,advancedMeasurements:[{category:"skinfold",code:"triceps",value:12,unit:"mm"},{category:"diameter",code:"humerus",value:6,unit:"cm"}]});
assert.equal(session.labPanels[0].results[0].flag,"high");
assert.equal(session.advancedMeasurements.length,2);
const nutrients=[{nutrientCode:"energy_kcal",amountPer100g:100},{nutrientCode:"carbohydrate_g",amountPer100g:10},{nutrientCode:"protein_g",amountPer100g:5},{nutrientCode:"fat_g",amountPer100g:4},{nutrientCode:"fiber_g",amountPer100g:3},{nutrientCode:"sodium_mg",amountPer100g:20},{nutrientCode:"calcium_mg",amountPer100g:100}];
const food=await api("catalogs/foods","POST",{name:"Alimento de prueba",category:"Prueba",sourceName:"Datos sintéticos de verificación",nutrients});
const recipeBody={name:"Preparación de prueba",category:"Prueba",instructions:"Preparación de ejemplo",servings:2,ingredients:[{foodId:food.id,amountGrams:200}]};
const recipe=await api("catalogs/recipes","POST",recipeBody);
assert.equal(Number(recipe.nutrients.find(n=>n.nutrientCode==="calcium_mg").amountPerServing),100);
await api("catalogs/recommendations","POST",{title:"Recurso de prueba",category:"General",content:"Contenido educativo de ejemplo"});
await api("catalogs/education-resources","POST",{title:"Guía de prueba",resourceType:"guide",storagePath:"https://example.test/guia"});
const plan=await api("planning/meal-plans/generate","POST",{
  patientId:patient.id,title:"Menú Pro de prueba",daysCount:2,
  requirement:{weightKg:70,heightCm:175,ageYears:30,sex:"male",formulaCode:"HARRIS_BENEDICT_1918",activityFactor:1.2,thermicEffectPercent:10,macroPercentages:{carbohydrate:50,protein:20,fat:30},nutrientTargets:[{nutrientCode:"fiber_g",targetAmount:20,unit:"g"},{nutrientCode:"calcium_mg",targetAmount:800,unit:"mg"}]},
  mealDistribution:[{mealType:"Comida de prueba",percentEnergy:100}],candidateItems:[{catalogType:"recipe",catalogId:recipe.id}],
});
assert.equal(plan.requirement.energy.formulaCode,"HARRIS_BENEDICT_1918");
assert.equal(plan.requirement.energy.basalEnergy,1702.0125);
assert.ok(plan.days[0].analysis.adequacy.find(n=>n.nutrientCode==="calcium_mg").percentage>0);
const shopping=await api(`planning/meal-plans/${plan.id}/shopping-list`,"POST",{});
assert.equal(shopping.items[0].name,"Alimento de prueba");assert.equal(shopping.items[0].unit,"g");
await api(`planning/meal-plans/${plan.id}/publish`,"POST",{expectedVersion:plan.version},409);
await api(`planning/meal-plans/${plan.id}/reviews`,"POST",{decision:"approved",comments:"Revisión de prueba"});
await api(`planning/meal-plans/${plan.id}/publish`,"POST",{expectedVersion:plan.version});
const consultation=await api("clinical/consultations","POST",{patientId:patient.id,title:"Consulta Pro de prueba",consultationType:"initial",occurredAt:new Date().toISOString(),data:{notes:"Ejemplo"}});
await api(`clinical/consultations/${consultation.id}/follow-ups`,"POST",{summary:"Seguimiento de prueba",nextSteps:"Revisión posterior"});
await api("notifications/preferences","POST",{patientId:patient.id,channel:"in_app",recipient:patient.id,reminderMinutes:60});
await api("notifications/alert-rules","POST",{name:"Seguimiento pendiente de prueba",ruleType:"patient_without_follow_up",conditions:{days:30},channels:["in_app"],enabled:true});
await api("scheduling/appointments","POST",{patientId:patient.id,title:"Seguimiento Pro",type:"follow_up",startsAt:new Date(Date.now()+86400000).toISOString(),endsAt:new Date(Date.now()+90000000).toISOString(),timeZone:"America/La_Paz"});

const pixel="iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=";
async function asset(name){return "data:image/png;base64,"+await readFile(`tmp/pro-pdf/${name}.png`).then(b=>b.toString("base64")).catch(()=>pixel);}
for(const layout of ["classic","minimal"]) {
  const template=await api("documents/templates","POST",{name:`Informe Pro ${layout}`,documentType:"progress_report",definition:{organizationName:"Consultorio de prueba",primaryColor:"#047857",footer:"Documento de prueba · NUTRIMEJOR",layout,signerName:"Profesional de prueba",logoDataUri:await asset("logo"),signatureDataUri:await asset("signature")}});
  const input={patientId:patient.id,title:"Informe profesional de prueba",documentType:"progress_report",templateId:template.id,patientDisplayName:"Paciente de prueba",sections:[{type:"heading",text:"Evolución y seguimiento"},{type:"paragraph",text:"Documento de verificación visual. Datos sintéticos, sin información clínica real."},{type:"table",columns:["Control","Descripción","Resultado"],rows:Array.from({length:45},(_,i)=>[String(i+1),"Registro de prueba con descripción para verificar los saltos de página y la lectura de la tabla.","Verificado"])},{type:"paragraph",text:"Cierre del informe y espacio de firma profesional."}]};
  let document=await api("documents/generated-documents","POST",input);
  for(let i=0;i<40&&!["completed","failed"].includes(document.status);i++){await wait(500);document=await api(`documents/generated-documents/${document.id}`);}
  assert.equal(document.status,"completed",document.failureReason);
  const access=await api(`documents/generated-documents/${document.id}/access-url`,"POST",{expiresInMinutes:15});
  const response=await fetch(`${base}/api/v1/documents/download/${access.url.split("/").pop()}`);
  assert.equal(response.status,200);
  const bytes=Buffer.from(await response.arrayBuffer());assert.equal(createHash("sha256").update(bytes).digest("hex"),document.sha256);
  await mkdir("output/pdf",{recursive:true});await writeFile(`output/pdf/pro-${layout}-verification.pdf`,bytes);
  if(layout==="minimal") {
    await api("subscriptions/subscriptions/current","PUT",{planCode:"BASIC"});
    await api("documents/generated-documents","POST",input,403);
  }
}
await api(`planning/meal-plans/${plan.id}/shopping-list`,"POST",{},403);
await api("planning/substitutions/evaluate","POST",{},403);
await api("measurements/measurement-sessions","POST",lab,403);
assert.equal((await api(`planning/meal-plans/${plan.id}`)).status,"published");
console.log("Pro: beneficios, bioquímica, biblioteca, fórmulas, adecuación, compras, revisión, seguimiento, agenda, PDF y downgrade verificados.");
