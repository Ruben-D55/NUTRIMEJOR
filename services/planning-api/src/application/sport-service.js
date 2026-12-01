import { z } from "zod";
import { randomInt } from "node:crypto";
import { sportMethodInput,sportMenuInput,calculateSportRequirements,proposeSportMenu } from "../domain/sport.js";
import { DomainError,forbidden } from "../domain/errors.js";
const id=z.string().uuid();
export class SportService {
  constructor(repository,catalogs,entitlements){Object.assign(this,{repository,catalogs,entitlements});}
  async access(actor,write=true) {
    if(["PATIENT","ASSISTANT"].includes(actor.organizationRole))throw forbidden();
    if(write)await this.entitlements.assert(actor.organizationId,"planning.sport");
  }
  async methods(actor){await this.access(actor,false);return this.repository.methods(actor);}
  async createMethod(actor,input){await this.access(actor);return this.repository.createMethod(actor,sportMethodInput.parse(input));}
  async calculate(actor,input){await this.access(actor);return calculateSportRequirements(input);}
  async preview(actor,value,context={}) {
    await this.access(actor);const input=sportMenuInput.parse(value);
    const recipes=await Promise.all(input.candidateIds.map(id=>this.catalogs.getRecipe(id,context)));
    return {input,...proposeSportMenu(input,recipes,()=>randomInt(0,1000000)/1000000)};
  }
  async save(actor,value,context={},menuId=null) {
    const parsed=z.object({input:sportMenuInput,expectedVersion:z.number().int().positive().optional()}).parse(value);
    if(!parsed.input.selections)throw new DomainError("Confirma las preparaciones del menú antes de guardarlo.",400);
    if(menuId&&!parsed.expectedVersion)throw new DomainError("Falta la versión del menú.",400);
    const snapshot=await this.preview(actor,parsed.input,context);
    return this.repository.save(actor,snapshot,menuId?id.parse(menuId):null,parsed.expectedVersion);
  }
  async list(actor,patientId){await this.access(actor,false);return this.repository.list(actor,patientId?id.parse(patientId):null);}
  async get(actor,menuId){await this.access(actor,false);return this.repository.get(actor,id.parse(menuId));}
  async versions(actor,menuId){await this.access(actor,false);return this.repository.versions(actor,id.parse(menuId));}
  async publish(actor,menuId,value) {
    await this.access(actor);const input=z.object({expectedVersion:z.number().int().positive(),reviewed:z.literal(true),reviewNote:z.string().trim().min(3).max(2000)}).parse(value);
    const menu=await this.repository.get(actor,id.parse(menuId));
    if(menu.status==="published")throw new DomainError("El menú ya está aprobado.",409);
    const snapshot={...menu.snapshot,review:{...input,actorId:actor.id,reviewedAt:new Date().toISOString()}};
    return this.repository.save(actor,snapshot,menu.id,input.expectedVersion,"published");
  }
}
