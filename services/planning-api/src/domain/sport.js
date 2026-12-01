import { z } from "zod";
import { restrictionSchema, nutrientsForCatalogItem, findRestrictionViolation } from "./record.js";
import { DomainError } from "./errors.js";

export const sportCategories = ["PRE_ENTRENO","INTRA_ENTRENO","POST_ENTRENO","DESAYUNO","ALMUERZO","MERIENDA","CENA","SNACK_DEPORTIVO"];
export const nutrientUnits = {energy_kcal:"kcal",carbohydrate_g:"g",protein_g:"g",fat_g:"g",fiber_g:"g",sodium_mg:"mg",calcium_mg:"mg",iron_mg:"mg",potassium_mg:"mg",magnesium_mg:"mg",zinc_mg:"mg",vitamin_c_mg:"mg",vitamin_d_ug:"ug",vitamin_b12_ug:"ug",folate_ug:"ug"};
const positive = z.number().finite().positive().max(100000);
export const sportMethodInput=z.object({
  name:z.string().trim().min(2).max(120), source:z.string().trim().min(3).max(500),
  energyMethod:z.enum(["per_kg","manual","lean_mass_linear"]),
  energyValue:positive, intercept:z.number().finite().min(0).max(10000).default(0),
  activityFactor:z.number().finite().min(1).max(3).default(1),
  carbohydratePerKg:positive,proteinPerKg:positive,fatPerKg:positive,
  baselineMlPerKg:z.number().finite().min(0).max(500),trainingMlPerHour:z.number().finite().min(0).max(5000),
  preStrategy:z.string().trim().max(2000).default(""),intraStrategy:z.string().trim().max(2000).default(""),postStrategy:z.string().trim().max(2000).default(""),
});
export const sportCalculationInput=z.object({method:sportMethodInput,weightKg:positive,leanMassKg:positive.nullable().default(null),trainingMinutes:z.number().finite().min(0).max(1440)}).superRefine((v,c)=>{
  if(v.method.energyMethod==="lean_mass_linear"&&(!v.leanMassKg||v.leanMassKg>v.weightKg)) c.addIssue({code:"custom",message:"La masa libre de grasa debe ser positiva y no superar la masa corporal."});
});
const round=n=>Number(n.toFixed(3));
export function calculateSportRequirements(value) {
  const input=sportCalculationInput.parse(value),m=input.method;
  const basal=m.energyMethod==="manual"?m.energyValue:m.energyMethod==="per_kg"?m.energyValue*input.weightKg:m.intercept+m.energyValue*input.leanMassKg;
  const energy=round(basal*m.activityFactor);
  const targets=[{nutrientCode:"energy_kcal",targetAmount:energy,unit:"kcal"},...["carbohydrate","protein","fat"].map(code=>({nutrientCode:code+"_g",targetAmount:round(input.weightKg*m[code+"PerKg"]),unit:"g"}))];
  const macroEnergy=round(targets[1].targetAmount*4+targets[2].targetAmount*4+targets[3].targetAmount*9);
  return {version:"sport-configurable-1.0.0",source:m.source,inputs:input,baseEnergy:round(basal),energyKcal:energy,macroEnergyKcal:macroEnergy,energyDifferenceKcal:round(macroEnergy-energy),targets,hydration:{baselineMl:round(input.weightKg*m.baselineMlPerKg),trainingMl:round(input.trainingMinutes/60*m.trainingMlPerHour)},strategies:{pre:m.preStrategy,intra:m.intraStrategy,post:m.postStrategy}};
}
const target=z.object({nutrientCode:z.enum(Object.keys(nutrientUnits)),targetAmount:positive,unit:z.string(),tolerancePercent:z.number().finite().min(0).max(100).default(10)}).superRefine((v,c)=>{if(v.unit!==nutrientUnits[v.nutrientCode])c.addIssue({code:"custom",message:"Unidad de nutriente incorrecta."});});
export const sportMenuInput=z.object({
  patientId:z.string().uuid(),title:z.string().trim().min(2).max(200),
  targets:z.array(target).min(4).max(20),
  categories:z.array(z.enum(sportCategories)).min(1).max(8),
  candidateIds:z.array(z.string().uuid()).min(1).max(100),
  restrictions:z.array(restrictionSchema).max(100).default([]),
  attempts:z.number().int().min(1).max(300).default(100),
  calculation:sportCalculationInput.nullable().default(null),
  selections:z.array(z.object({category:z.enum(sportCategories),recipeId:z.string().uuid(),servings:z.number().finite().positive().max(100)})).max(8).optional(),
}).superRefine((v,c)=>{
  if(new Set(v.categories).size!==v.categories.length||new Set(v.candidateIds).size!==v.candidateIds.length||new Set(v.targets.map(t=>t.nutrientCode)).size!==v.targets.length)c.addIssue({code:"custom",message:"No repitas categorías, preparaciones ni metas."});
  if(["energy_kcal","carbohydrate_g","protein_g","fat_g"].some(code=>!v.targets.some(t=>t.nutrientCode===code)))c.addIssue({code:"custom",message:"Define las metas de energía, CHO, proteínas y grasas."});
  if(v.selections&&(v.selections.length!==v.categories.length||new Set(v.selections.map(s=>s.category)).size!==v.categories.length||v.selections.some(s=>!v.categories.includes(s.category))))c.addIssue({code:"custom",message:"Selecciona una preparación por categoría."});
});

export function analyzeSportMenu(input, selections, recipes) {
  const meals=selections.map(selection=>{
    const recipe=recipes.find(r=>r.id===selection.recipeId);
    if(!recipe||!input.candidateIds.includes(recipe.id)||recipe.category!==`SPORT:${selection.category}`)throw new DomainError("La preparación no pertenece a la categoría seleccionada.",422,"SPORT_CATEGORY_MISMATCH");
    const violation=findRestrictionViolation(recipe,input.restrictions);
    if(violation)throw new DomainError(`La preparación ${recipe.name} no respeta ${violation.value}.`,422,"PLAN_RESTRICTION_VIOLATION");
    return {...selection,name:recipe.name,catalogVersion:recipe.version,nutrients:nutrientsForCatalogItem(recipe,"recipe",selection.servings)};
  });
  const analysis=input.targets.map(t=>{
    const complete=meals.every(m=>m.nutrients.some(n=>n.nutrientCode===t.nutrientCode&&n.unit===t.unit&&n.complete!==false));
    const actual=complete?round(meals.reduce((sum,m)=>sum+m.nutrients.find(n=>n.nutrientCode===t.nutrientCode).amount,0)):null;
    const deviation=actual===null?null:round((actual-t.targetAmount)/t.targetAmount*100);
    return {...t,actual,deviationPercent:deviation,complete,met:deviation!==null&&Math.abs(deviation)<=t.tolerancePercent};
  });
  return {meals,analysis,meetsTargets:analysis.every(n=>n.met),calculation:input.calculation?calculateSportRequirements(input.calculation):null};
}

export function proposeSportMenu(value,recipes,random=Math.random) {
  const input=sportMenuInput.parse(value);
  if(input.selections)return {...analyzeSportMenu(input,input.selections,recipes),attemptsUsed:0,mode:"manual"};
  const pools=input.categories.map(category=>({category,recipes:recipes.filter(r=>input.candidateIds.includes(r.id)&&r.category===`SPORT:${category}`&&!findRestrictionViolation(r,input.restrictions))}));
  if(pools.some(p=>!p.recipes.length))throw new DomainError("Faltan preparaciones compatibles en: "+pools.filter(p=>!p.recipes.length).map(p=>p.category).join(", "),422,"SPORT_EMPTY_CATEGORY");
  let best,bestScore=Infinity,attemptsUsed=0;
  for(let i=0;i<input.attempts;i++) {
    const selections=pools.map(p=>({category:p.category,recipeId:p.recipes[Math.floor(random()*p.recipes.length)].id,servings:1}));
    const result=analyzeSportMenu(input,selections,recipes);
    const score=result.analysis.reduce((sum,n)=>sum+(n.complete?Math.abs(n.deviationPercent):1000000),0);
    attemptsUsed++;
    if(result.meetsTargets||score<bestScore){best=result;bestScore=score;}
    if(result.meetsTargets)break;
  }
  return {...best,attemptsUsed,mode:"generated"};
}
