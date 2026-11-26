import { proxyService } from "@/lib/server/service-client";
export function GET(request: Request) {
  return proxyService("patients", "/v1/patients/active-count", request);
}