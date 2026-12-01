import { database,sql } from "./database.js";
import { conflict,notFound } from "../../domain/errors.js";
const map=row=>({...row,snapshot:row.snapshot?JSON.parse(row.snapshot):undefined});
export class SportRepository {
  async methods(actor) { return (await (await database()).request().input("org",sql.UniqueIdentifier,actor.organizationId).query("SELECT Id AS id, Definition AS definition FROM SportMethods WHERE IdOrganizacion=@org ORDER BY CreatedAt DESC")).recordset.map(r=>({id:r.id,...JSON.parse(r.definition)})); }
  async createMethod(actor,definition) {
    const result=await (await database()).request().input("org",sql.UniqueIdentifier,actor.organizationId).input("owner",sql.Int,actor.id).input("definition",sql.NVarChar(sql.MAX),JSON.stringify(definition)).query("INSERT INTO SportMethods(IdOrganizacion,Definition,CreatedBy) OUTPUT INSERTED.Id AS id VALUES(@org,@definition,@owner)");
    return {id:result.recordset[0].id,...definition};
  }
  async list(actor,patientId) { return (await (await database()).request().input("org",sql.UniqueIdentifier,actor.organizationId).input("patient",sql.UniqueIdentifier,patientId).query("SELECT Id AS id, IdPaciente AS patientId, Title AS title, Status AS status, Version AS version, UpdatedAt AS updatedAt FROM SportMenus WHERE IdOrganizacion=@org AND (@patient IS NULL OR IdPaciente=@patient) ORDER BY UpdatedAt DESC")).recordset; }
  async get(actor,id) {
    const result=await (await database()).request().input("org",sql.UniqueIdentifier,actor.organizationId).input("id",sql.UniqueIdentifier,id).query("SELECT Id AS id, IdPaciente AS patientId, Title AS title, Status AS status, Version AS version, Snapshot AS snapshot FROM SportMenus WHERE IdOrganizacion=@org AND Id=@id");
    if(!result.recordset[0])throw notFound();return map(result.recordset[0]);
  }
  async versions(actor,id) {
    await this.get(actor,id);
    return (await (await database()).request().input("id",sql.UniqueIdentifier,id).query("SELECT Version AS version, Snapshot AS snapshot, CreatedAt AS createdAt FROM SportMenuVersions WHERE MenuId=@id ORDER BY Version DESC")).recordset.map(map);
  }
  async save(actor,snapshot,id=null,expectedVersion=null,status="draft") {
    const transaction=new sql.Transaction(await database());await transaction.begin();
    try {
      const request=new sql.Request(transaction).input("org",sql.UniqueIdentifier,actor.organizationId).input("id",sql.UniqueIdentifier,id).input("expected",sql.Int,expectedVersion).input("owner",sql.Int,actor.id).input("patient",sql.UniqueIdentifier,snapshot.input.patientId).input("title",sql.NVarChar(200),snapshot.input.title).input("snapshot",sql.NVarChar(sql.MAX),JSON.stringify(snapshot)).input("status",sql.VarChar(20),status);
      const result=await request.query(id?`UPDATE SportMenus SET Title=@title, Snapshot=@snapshot, Status=@status, Version=Version+1, UpdatedAt=SYSUTCDATETIME() OUTPUT INSERTED.Id AS id, INSERTED.Version AS version WHERE Id=@id AND IdOrganizacion=@org AND IdPaciente=@patient AND Version=@expected`:`INSERT INTO SportMenus(IdOrganizacion,IdPaciente,Title,Snapshot,CreatedBy) OUTPUT INSERTED.Id AS id, INSERTED.Version AS version VALUES(@org,@patient,@title,@snapshot,@owner)`);
      if(!result.recordset[0])throw conflict("El menú cambió. Recarga antes de guardar.");
      const row=result.recordset[0];
      await new sql.Request(transaction).input("id",sql.UniqueIdentifier,row.id).input("version",sql.Int,row.version).input("owner",sql.Int,actor.id).input("snapshot",sql.NVarChar(sql.MAX),JSON.stringify({...snapshot,status})).query("INSERT INTO SportMenuVersions(MenuId,Version,Snapshot,CreatedBy) VALUES(@id,@version,@snapshot,@owner)");
      const event={eventId:crypto.randomUUID(),eventType:"planning.sport.menu.saved.v1",occurredAt:new Date().toISOString(),organizationId:actor.organizationId,actorId:actor.id,aggregateId:row.id,data:{patientId:snapshot.input.patientId,menuId:row.id,version:row.version,status}};
      await new sql.Request(transaction).input("id",sql.UniqueIdentifier,row.id).input("payload",sql.NVarChar(sql.MAX),JSON.stringify(event)).query("INSERT INTO OutboxMessages(EventType,AggregateId,Payload) VALUES('planning.sport.menu.saved.v1',@id,@payload)");
      await transaction.commit();return this.get(actor,row.id);
    }catch(e){if(!transaction._aborted)await transaction.rollback();throw e;}
  }
}
