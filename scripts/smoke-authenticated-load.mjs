import process from "node:process";

const url = process.env.LOAD_TEST_URL || `${process.env.GATEWAY_API_URL || "http://localhost:4080"}/health/ready`;
const token = process.env.LOAD_TEST_TOKEN;
const concurrency = Math.max(1, Number(process.env.CONCURRENCY || 10));
const requests = Math.max(concurrency, Number(process.env.REQUESTS || 100));
if (!token) throw new Error("Define LOAD_TEST_TOKEN con un token de prueba de corta duración; no lo registres en consola.");
const durations = [];
let failures = 0;
let next = 0;
async function worker() {
  while (true) {
    const index = next++;
    if (index >= requests) return;
    const started = performance.now();
    try {
      const response = await fetch(url, { headers: { authorization: `Bearer ${token}`, accept: "application/json" } });
      if (!response.ok) failures += 1;
    } catch {
      failures += 1;
    } finally {
      durations.push(performance.now() - started);
    }
  }
}
await Promise.all(Array.from({ length: concurrency }, worker));
durations.sort((a, b) => a - b);
const percentile = (value) => durations[Math.min(durations.length - 1, Math.floor(durations.length * value))] || 0;
console.log(JSON.stringify({ url, requests, concurrency, failures, p50Ms: Number(percentile(0.5).toFixed(2)), p95Ms: Number(percentile(0.95).toFixed(2)), maxMs: Number((durations.at(-1) || 0).toFixed(2)) }));
if (failures) process.exit(1);
