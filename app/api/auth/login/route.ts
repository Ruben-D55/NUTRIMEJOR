import { NextResponse } from "next/server";
import { callService, refreshCookie, sessionCookie } from "@/lib/server/service-client";
import { allowRequest, clientAddress, loginInput, readJson } from "@/lib/server/security";

export async function POST(request: Request) {
  const limit = allowRequest(`login:${clientAddress(request)}`, 12, 15 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ error: "Demasiados intentos. Intenta más tarde." }, { status: 429, headers: { "retry-after": String(limit.retryAfter) } });
  try {
    const body = loginInput.parse(await readJson(request));
    const response = await callService(
      "identity",
      "/v1/sessions",
      { method: "POST", body: JSON.stringify(body) },
      request,
    );
    const data = await response.json();
    if (!response.ok) return NextResponse.json(data, { status: response.status });

    const result = NextResponse.json({ user: data.user });
    result.cookies.set("nm_session", data.accessToken, sessionCookie);
    result.cookies.set("nm_refresh", data.refreshToken, refreshCookie);
    return result;
  } catch (error) {
    if (error instanceof SyntaxError || (error instanceof Error && error.name === "ZodError")) return NextResponse.json({ error: "Datos de acceso inválidos." }, { status: 400 });
    if (error instanceof Error && error.message === "PAYLOAD_TOO_LARGE") return NextResponse.json({ error: "Solicitud demasiado grande." }, { status: 413 });
    return NextResponse.json({ error: "El servicio de identidad no está disponible." }, { status: 503 });
  }
}
