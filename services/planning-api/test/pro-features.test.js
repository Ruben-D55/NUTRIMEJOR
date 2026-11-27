import assert from "node:assert/strict";
import test from "node:test";
import { calculateRequirements, calculateAdequacy, requirementSchema } from "../src/domain/record.js";
import { RecordService } from "../src/application/record-service.js";

const requirement = {weightKg:70,heightCm:175,ageYears:30,sex:"male",activityFactor:1.2,thermicEffectPercent:10,macroPercentages:{carbohydrate:50,protein:20,fat:30}};
test("Harris Benedict 1918 has independent reference results for both sexes",()=>{
  const male=calculateRequirements(requirementSchema.parse({...requirement,formulaCode:"HARRIS_BENEDICT_1918"}));
  const female=calculateRequirements(requirementSchema.parse({...requirement,sex:"female",formulaCode:"HARRIS_BENEDICT_1918"}));
  assert.equal(male.basalEnergy,1702.0125);
  assert.equal(female.basalEnergy,1507.9455);
  assert.match(male.source,/10.1073/);
});
test("adequacy distinguishes missing data from a measured zero",()=>{
  const requirements=calculateRequirements(requirementSchema.parse(requirement));
  const targets=[{nutrientCode:"sodium_mg",targetAmount:500,unit:"mg"}];
  const analyze=nutrients=>calculateAdequacy([{meals:[{items:[{nutrients}]}]}],requirements,targets)[0].analysis.adequacy.find(a=>a.nutrientCode==="sodium_mg");
  assert.equal(analyze([]).percentage,null);
  assert.equal(analyze([{nutrientCode:"sodium_mg",amount:0,unit:"mg"}]).percentage,0);
  assert.equal(analyze([{nutrientCode:"sodium_mg",amount:100,unit:"mg"}]).percentage,20);
  assert.equal(analyze([{nutrientCode:"sodium_mg",amount:100,unit:"g"}]).percentage,null);
});
test("shopping lists expand recipe servings into ingredient grams",async()=>{
  const id="11111111-1111-4111-8111-111111111111";
  const plan={id,patientId:id,days:[{meals:[{items:[
    {catalogId:id,catalogType:"recipe",amount:3,catalogSnapshot:{servings:2,ingredients:[{foodId:"oats",amountGrams:100,foodSnapshot:{name:"Avena"}}]}},
    {catalogId:"oats",catalogType:"food",amount:50,amountUnit:"g",catalogSnapshot:{name:"Avena"}},
  ]}]}]};
  const service=new RecordService({get:async()=>plan,createShoppingList:async(_a,_p,items)=>items},null,{assert:async(_org,code)=>assert.equal(code,"planning.shopping")});
  assert.deepEqual(await service.shoppingList({organizationRole:"OWNER"},id),[{name:"Avena",unit:"g",amount:200}]);
});
test("advanced operations stop when the membership refuses them",async()=>{
  const denied=Object.assign(new Error("Not entitled"),{status:403});
  const service=new RecordService({},null,{assert:async()=>{throw denied;}});
  await assert.rejects(()=>service.shoppingList({organizationRole:"OWNER"},"invalid"),e=>e===denied);
  await assert.rejects(()=>service.substitutions({organizationRole:"OWNER"},{}),e=>e===denied);
});
