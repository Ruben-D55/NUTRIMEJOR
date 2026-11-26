import { proxyService } from "@/lib/server/service-client";
export function GET(request: Request) {
  return proxyService("catalogs", "/v1/foods", request);
}
export function POST(request: Request) {
  return proxyService("catalogs", "/v1/foods", request);
}