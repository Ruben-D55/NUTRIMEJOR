import assert from "node:assert/strict";

const base = process.env.GATEWAY_API_URL || "http://127.0.0.1:4080";
let token;
async function request(path, method = "GET", body) {
  const res = await fetch(base + "/api/v1/" + path, {
    method, headers: { "content-type": "application/json", ...(token && { authorization: "Bearer " + token }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

const account = await request("identity/users", "POST", {
  name: "Prueba de cupos", email: `capacity-${Date.now()}@example.test`, password: "Password123!",
});
assert.equal(account.status, 201);
token = account.data.accessToken;
const basic = await request("subscriptions/entitlements");
assert.equal(basic.data.subscription.planCode, "BASIC");
const quota = basic.data.features.find(f => f.code === "patients.active").quota;
assert.equal(quota, 50);
const patient = { names: "Paciente", lastNames: "De prueba", status: "Activo" };
let first;
for (let i = 0; i < quota - 1; i++) {
  const res = await request("patients", "POST", patient);
  assert.equal(res.status, 201);
  first ??= res.data.id;
}
const concurrent = await Promise.all([request("patients", "POST", patient), request("patients", "POST", patient)]);
assert.deepEqual(concurrent.map(r => r.status).sort(), [201, 409]);
assert.equal(concurrent.find(r => r.status === 409).data.code, "QUOTA_EXCEEDED");
assert.equal((await request("patients/active-count")).data.used, quota);
const inactive = await request("patients", "POST", { ...patient, status: "Inactivo" });
assert.equal(inactive.status, 201);
assert.equal((await request("patients/" + inactive.data.id, "PUT", patient)).status, 409);
assert.equal((await request("patients/" + first, "PUT", { ...patient, status: "Inactivo" })).status, 200);
assert.equal((await request("patients/" + inactive.data.id, "PUT", patient)).status, 200);
const advanced = await request("measurements/measurement-sessions", "POST", {
  patientId:first,title:"Prueba",advancedMeasurements:[{category:"skinfold",code:"test_fold",value:10,unit:"mm"}],
});
assert.equal(advanced.data.code, "FEATURE_NOT_ENTITLED");
await request("subscriptions/subscriptions/current/cancel", "POST", {reason:"Prueba"});
assert.equal((await request("clinical/consultations", "POST", {patientId:first,title:"Ejemplo"})).status, 403);
console.log("Básica: cupos concurrentes, reactivación de fichas, bloqueo avanzado y cancelación verificados.");
