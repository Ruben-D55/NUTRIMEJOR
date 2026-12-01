import http from "node:http";
import { ZodError } from "zod";
import { DomainError, unauthorized } from "../../domain/errors.js";
import { verifyServiceRequest } from "../../infrastructure/security/service-auth.js";

function send(response, status, body, requestId) {
  const headers = {
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "x-request-id": requestId,
  };
  if (body !== undefined) headers["content-type"] = "application/json; charset=utf-8";
  response.writeHead(status, headers);
  response.end(body === undefined ? "" : JSON.stringify(body));
}

async function readJson(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 1_000_000) throw new DomainError("Solicitud demasiado grande.", 413, "PAYLOAD_TOO_LARGE");
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
  } catch {
    throw new DomainError("El cuerpo debe ser JSON válido.", 400, "INVALID_JSON");
  }
}


export function createServer(records, identity, config, readiness, sport) {
  return http.createServer(async (request, response) => {
    const requestId = request.headers["x-request-id"] || crypto.randomUUID();
    const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);
    const startedAt = Date.now();
    try {
      if (request.method === "GET" && ["/health", "/health/live"].includes(url.pathname)) {
        return send(response, 200, { status: "ok", service: config.serviceName }, requestId);
      }
      if (request.method === "GET" && url.pathname === "/health/ready") {
        await readiness();
        return send(response, 200, { status: "ready", service: config.serviceName }, requestId);
      }
      if (!verifyServiceRequest(request, config.serviceKey)) {
        throw unauthorized("Cliente de servicio no autorizado.");
      }
      const actor = await identity.authenticate(request.headers.authorization, requestId);
      const context={authorization:request.headers.authorization,requestId};
      if(url.pathname==="/v1/sport/methods"&&request.method==="GET")return send(response,200,await sport.methods(actor),requestId);
      if(url.pathname==="/v1/sport/methods"&&request.method==="POST")return send(response,201,await sport.createMethod(actor,await readJson(request)),requestId);
      if(url.pathname==="/v1/sport/calculate"&&request.method==="POST")return send(response,200,await sport.calculate(actor,await readJson(request)),requestId);
      if(url.pathname==="/v1/sport/menus/preview"&&request.method==="POST")return send(response,200,await sport.preview(actor,await readJson(request),context),requestId);
      if(url.pathname==="/v1/sport/menus"&&request.method==="GET")return send(response,200,await sport.list(actor,url.searchParams.get("patientId")),requestId);
      if(url.pathname==="/v1/sport/menus"&&request.method==="POST")return send(response,201,await sport.save(actor,await readJson(request),context),requestId);
      const sportMenu=url.pathname.match(/^\/v1\/sport\/menus\/([^/]+)(?:\/(publish|versions))?$/);
      if(sportMenu){
        if(request.method==="GET"&&!sportMenu[2])return send(response,200,await sport.get(actor,sportMenu[1]),requestId);
        if(request.method==="PUT"&&!sportMenu[2])return send(response,200,await sport.save(actor,await readJson(request),context,sportMenu[1]),requestId);
        if(request.method==="GET"&&sportMenu[2]==="versions")return send(response,200,await sport.versions(actor,sportMenu[1]),requestId);
        if(request.method==="POST"&&sportMenu[2]==="publish")return send(response,200,await sport.publish(actor,sportMenu[1],await readJson(request)),requestId);
      }

      if (url.pathname === "/v1/meal-plans/generate" && request.method === "POST") {
        return send(response, 201, await records.generate(actor, await readJson(request), {
          authorization: request.headers.authorization,
          requestId,
        }), requestId);
      }
      if (url.pathname === "/v1/sport/meal-plans/generate" && request.method === "POST") {
        return send(response, 201, await records.generateSport(actor, await readJson(request), {
          authorization: request.headers.authorization,
          requestId,
        }), requestId);
      }
      if (url.pathname === "/v1/substitutions/evaluate" && request.method === "POST") {
        return send(response, 200, await records.substitutions(actor, await readJson(request), {
          authorization: request.headers.authorization,
          requestId,
        }), requestId);
      }
      if (url.pathname === config.resourcePath && request.method === "GET") {
        return send(response, 200, await records.list(actor, url.searchParams.get("patientId")), requestId);
      }
      if (url.pathname === config.resourcePath && request.method === "POST") {
        return send(response, 201, await records.create(actor, await readJson(request), {
          authorization: request.headers.authorization,
          requestId,
        }), requestId);
      }

      const command = url.pathname.match(new RegExp(`^${config.resourcePath}/([^/]+)/(publish|versions)$`));
      if (command && command[2] === "publish" && request.method === "POST") {
        return send(
          response,
          200,
          await records.publish(actor, decodeURIComponent(command[1]), await readJson(request)),
          requestId,
        );
      }
      if (command && command[2] === "versions" && request.method === "GET") {
        return send(response, 200, await records.versions(actor, decodeURIComponent(command[1])), requestId);
      }

      const proCommand = url.pathname.match(new RegExp(`^${config.resourcePath}/([^/]+)/(shopping-list|reviews)$`));
      if (proCommand && proCommand[2] === "shopping-list" && request.method === "POST") {
        return send(response, 201, await records.shoppingList(actor, decodeURIComponent(proCommand[1])), requestId);
      }
      if (proCommand && proCommand[2] === "reviews" && request.method === "POST") {
        return send(response, 201, await records.review(
          actor,
          decodeURIComponent(proCommand[1]),
          await readJson(request),
        ), requestId);
      }

      const item = url.pathname.match(new RegExp(`^${config.resourcePath}/([^/]+)$`));
      if (item && request.method === "GET") {
        return send(response, 200, await records.get(actor, decodeURIComponent(item[1])), requestId);
      }
      return send(response, 404, { error: "Ruta no encontrada.", code: "ROUTE_NOT_FOUND" }, requestId);
    } catch (error) {
      if (error instanceof ZodError) {
        send(response, 400, { error: error.issues[0]?.message || "Datos inválidos.", code: "VALIDATION_ERROR" }, requestId);
      } else if (error instanceof DomainError) {
        send(response, error.status, { error: error.message, code: error.code }, requestId);
      } else {
        console.error(JSON.stringify({ requestId, error: error?.stack || String(error) }));
        send(response, 500, { error: "Error interno del servicio.", code: "INTERNAL_ERROR" }, requestId);
      }
    } finally {
      console.log(JSON.stringify({ requestId, method: request.method, path: url.pathname, ms: Date.now() - startedAt }));
    }
  });
}
