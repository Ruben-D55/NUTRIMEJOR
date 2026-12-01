import test from "node:test";
import assert from "node:assert/strict";
import { calculateSportRequirements,proposeSportMenu,sportMenuInput } from "../src/domain/sport.js";
import { SportService } from "../src/application/sport-service.js";
const id="11111111-1111-4111-8111-111111111111",second="22222222-2222-4222-8222-222222222222";
const codes=["energy_kcal","carbohydrate_g","protein_g","fat_g"],units=["kcal","g","g","g"];
const recipe=(id,amounts)=>({id,name:"Preparación de prueba",category:"SPORT:DESAYUNO",version:1,ingredients:[{foodSnapshot:{nutrients:codes.map((code,i)=>({code,unit:units[i]}))}}],nutrients:codes.map((nutrientCode,i)=>({nutrientCode,unit:units[i],amountPerServing:amounts[i]}))});
const input={patientId:id,title:"Menú de prueba",categories:["DESAYUNO"],candidateIds:[id,second],targets:codes.map((nutrientCode,i)=>({nutrientCode,unit:units[i],targetAmount:[100,10,5,4][i],tolerancePercent:0})),attempts:5};
test("Sport retries combinations and reports infeasible targets honestly",()=>{
  let calls=0;const recipes=[recipe(id,[200,20,10,8]),recipe(second,[100,10,5,4])];
  const result=proposeSportMenu(input,recipes,()=>calls++===0?0:0.99);
  assert.equal(result.meetsTargets,true);assert.equal(result.attemptsUsed,2);assert.equal(result.meals[0].recipeId,second);
  const impossible=proposeSportMenu({...input,candidateIds:[id]},[recipes[0]]);
  assert.equal(impossible.meetsTargets,false);assert.equal(impossible.attemptsUsed,5);
});
test("manual portions are recomputed; unknown nutrients do not count as zero",()=>{
  const r=recipe(id,[100,10,5,4]);
  let result=proposeSportMenu({...input,candidateIds:[id],selections:[{category:"DESAYUNO",recipeId:id,servings:2}]},[r]);
  assert.equal(result.analysis[0].actual,200);assert.equal(result.meetsTargets,false);
  r.ingredients[0].foodSnapshot.nutrients=[];
  result=proposeSportMenu({...input,candidateIds:[id]},[r]);assert.equal(result.analysis[0].actual,null);
});
test("a feasible combination wins over a lower score that violates a stricter tolerance",()=>{
  let calls=0;
  const targets=input.targets.map(t=>({...t,tolerancePercent:t.nutrientCode==="energy_kcal"?0:100}));
  const result=proposeSportMenu({...input,targets},[recipe(id,[101,10,5,4]),recipe(second,[100,15,5,4])],()=>calls++===0?0:0.99);
  assert.equal(result.meetsTargets,true);assert.equal(result.meals[0].recipeId,second);
});
test("Sport enforces categories, restrictions, units and required targets",()=>{
  const r=recipe(id,[100,10,5,4]);
  assert.throws(()=>proposeSportMenu({...input,categories:["CENA"]},[r]),/Faltan preparaciones/);
  assert.throws(()=>proposeSportMenu({...input,restrictions:[{type:"excluded",foodId:id,value:"Ejemplo"}],selections:[{category:"DESAYUNO",recipeId:id,servings:1}]},[r]));
  assert.equal(sportMenuInput.safeParse({...input,targets:input.targets.slice(1)}).success,false);
  assert.equal(sportMenuInput.safeParse({...input,targets:input.targets.map(t=>({...t,unit:"kg"}))}).success,false);
});
test("configurable arithmetic preserves source and distinguishes energy targets",()=>{
  const result=calculateSportRequirements({weightKg:80,trainingMinutes:60,method:{name:"Ejemplo",source:"Protocolo sintético",energyMethod:"per_kg",energyValue:25,activityFactor:1,carbohydratePerKg:3,proteinPerKg:1,fatPerKg:1,baselineMlPerKg:20,trainingMlPerHour:300}});
  assert.equal(result.energyKcal,2000);assert.equal(result.targets[1].targetAmount,240);assert.equal(result.hydration.baselineMl,1600);assert.equal(result.hydration.trainingMl,300);assert.equal(result.energyDifferenceKcal,0);
});
test("Sport access and saved menus cannot bypass membership or professional review",async()=>{
  const service=new SportService({},null,{assert:async()=>{throw new Error("Sport required");}});
  await assert.rejects(()=>service.preview({organizationRole:"OWNER"},{}),/Sport required/);
  await assert.rejects(()=>service.methods({organizationRole:"PATIENT"}),/permisos/);
  const allowed=new SportService({},null,{assert:async()=>{}});
  await assert.rejects(()=>allowed.publish({organizationRole:"OWNER"},id,{expectedVersion:1,reviewed:false,reviewNote:"Ejemplo"}));
});
