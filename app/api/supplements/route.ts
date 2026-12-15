import { proxyService } from "@/lib/server/service-client";

export async function GET(request: Request) {
  return proxyService("catalogs", "/v1/supplements", request);
}

export async function POST(request: Request) {
  return proxyService("catalogs", "/v1/supplements", request);
}
