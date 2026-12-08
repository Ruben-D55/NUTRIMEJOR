import { NextResponse } from "next/server";
import { callService, refreshCookie, sessionCookie } from "@/lib/server/service-client";
import { allowRequest, clientAddress, readJson, registrationInput } from "@/lib/server/security";

export async function POST(request: Request) {
  const limit = allowRequest(`register:${clientAddress(request)}`, 5, 60 * 60 * 1000);
  if (!limit.allowed) return NextResponse.json({ error: "Demasiados registros desde esta dirección." }, { status: 429, headers: { "retry-after": String(limit.retryAfter) } });
  try {
    const body = registrationInput.parse(await readJson(request));
    const response = await callService(
      "identity",
      "/v1/users",
      { method: "POST", body: JSON.stringify(body) },
      request,
    );
    const data = await response.json();
    if (!response.ok) return NextResponse.json(data, { status: response.status });

    const result = NextResponse.json({ user: data.user }, { status: 201 });
    result.cookies.set("nm_session", data.accessToken, sessionCookie);
    result.cookies.set("nm_refresh", data.refreshToken, refreshCookie);
    return result;
  } catch (error) {
    if (error instanceof SyntaxError || (error instanceof Error && error.name === "ZodError")) return NextResponse.json({ error: "Datos de registro inválidos." }, { status: 400 });
    if (error instanceof Error && error.message === "PAYLOAD_TOO_LARGE") return NextResponse.json({ error: "Solicitud demasiado grande." }, { status: 413 });
    return NextResponse.json({ error: "El servicio de identidad no está disponible." }, { status: 503 });
  }
}
