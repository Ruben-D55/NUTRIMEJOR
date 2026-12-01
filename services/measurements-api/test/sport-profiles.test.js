import test from "node:test";
import assert from "node:assert/strict";
import { sportProfiles } from "../src/domain/sport-profiles.js";
import { sportAssessmentInput,evaluatorInput } from "../src/domain/record.js";
test("ISAK restricted has 21 sites and full has 43; instructor shares full profile",()=>{
 assert.equal(sportProfiles[0].sites.length,21);assert.equal(sportProfiles[1].sites.length,43);assert.deepEqual(sportProfiles[1].sites,sportProfiles[2].sites);
 assert.equal(evaluatorInput.safeParse({displayName:"Evaluador",isakLevel:3,accreditationCode:"TEST"}).success,true);
});
test("complete profiles require all sites, valid units, and no duplicate site",()=>{
 const id="11111111-1111-4111-8111-111111111111";
 const base={patientId:id,evaluatorId:id,protocolCode:"ISAK_1",profileVersion:"2026.1",completeProfile:true,sport:"Prueba",assessedAt:"2026-11-27T10:00:00Z",ageYears:30,sex:"female",measurements:sportProfiles[0].sites.map(s=>({...s,value:10,side:"right",equipment:"Prueba"}))};
 assert.equal(sportAssessmentInput.safeParse(base).success,true);
 assert.equal(sportAssessmentInput.safeParse({...base,measurements:base.measurements.slice(1)}).success,false);
 assert.equal(sportAssessmentInput.safeParse({...base,completeProfile:false,measurements:base.measurements.slice(1)}).success,true);
 assert.equal(sportAssessmentInput.safeParse({...base,measurements:[...base.measurements,base.measurements[0]]}).success,false);
});
