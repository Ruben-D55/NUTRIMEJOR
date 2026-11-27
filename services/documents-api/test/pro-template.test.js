import assert from "node:assert/strict";
import test from "node:test";
import { RecordService } from "../src/application/record-service.js";
import { templateInput } from "../src/domain/generation.js";

test("professional templates require membership even when reused after downgrade",async()=>{
  let consumed=false;
  const id="11111111-1111-4111-8111-111111111111";
  const denied=Object.assign(new Error("Pro required"),{status:403});
  const service=new RecordService({}, {templates:async()=>[{id,definition:{signerName:"Profesional"}}]},
    {assert:async()=>{throw denied;},consume:async()=>{consumed=true;}});
  await assert.rejects(()=>service.createTemplate({}, {name:"Informe",documentType:"progress_report",definition:{signerName:"Profesional"}}),e=>e===denied);
  await assert.rejects(()=>service.generate({}, {patientId:id,title:"Informe",documentType:"progress_report",templateId:id,patientDisplayName:"Prueba",sections:[{type:"paragraph",text:"Prueba"}]}),e=>e===denied);
  assert.equal(consumed,false);
});
test("template assets cannot be remote URLs or arbitrary base64",()=>{
  for(const logoDataUri of ["https://example.test/logo.png","data:image/svg+xml;base64,PHN2Zz4=","data:image/png;base64,AAAA"]) {
    assert.equal(templateInput.safeParse({name:"Informe",documentType:"progress_report",definition:{logoDataUri}}).success,false);
  }
});
