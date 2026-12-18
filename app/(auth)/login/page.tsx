"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Mail } from "lucide-react";

export default function Login() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [register, setRegister] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch(`/api/auth/${register ? "register" : "login"}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...(register ? { name: form.get("name") } : {}),
        email: form.get("email"),
        password: form.get("password"),
      }),
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) return setError(data.error || "No se pudo ingresar.");
    router.replace("/dashboard");
    router.refresh();
  }

  return (
    <main className="grid min-h-screen bg-[#f4fbf8] lg:grid-cols-[46%_1fr] dark:bg-emerald-950">
      <section className="relative hidden overflow-hidden bg-gradient-to-br from-[#24112d] via-[#5b216e] to-[#0f766e] p-14 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border-[28px] border-[#c4b5fd]/35" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full border-[22px] border-[#fb7185]/35" />
        <b className="relative grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-[#c4b5fd] to-[#fb7185] text-2xl text-[#24112d] shadow-lg">N</b>
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#ddd6fe]">Nutrición con propósito</p>
          <h1 className="mt-4 font-display text-6xl font-extrabold leading-tight">Cuida mejor.<br />Avanza mejor.</h1>
          <p className="mt-5 max-w-md text-emerald-100">Pacientes, planes y cálculos nutricionales en un solo lugar.</p>
        </div>
      </section>
      <section className="grid place-items-center bg-white/35 p-6 backdrop-blur-xl dark:bg-[#24112d]/35">
        <form className="glass-panel w-full max-w-md rounded-3xl p-7 sm:p-9" onSubmit={submit}>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">NUTRIMEJOR</p>
          <h2 className="mt-2 font-display text-4xl font-extrabold">{register ? "Crear cuenta" : "Iniciar sesión"}</h2>
          <p className="mt-3 text-slate-500">{register ? "Regístrate como nutricionista." : "Ingresa tus datos para acceder."}</p>
          {register && <>
            <label className="mt-7 block text-sm font-semibold">Nombre completo</label>
            <input name="name" className="field h-12" required />
          </>}
          <label className="mt-5 block text-sm font-semibold">Correo electrónico</label>
          <div className="relative mt-2">
            <Mail className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
            <input name="email" className="field h-12 pl-12" type="email" required />
          </div>
          <label className="mt-5 block text-sm font-semibold">Contraseña</label>
          <div className="relative mt-2">
            <Lock className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
            <input name="password" className="field h-12 pl-12" type="password" minLength={8} required />
          </div>
          {!register && <Link className="mt-3 block text-right text-sm font-semibold text-emerald-700" href="/recuperar">¿Olvidaste tu contraseña?</Link>}
          {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
          <button disabled={busy} className="primary-button mt-7 w-full">
            {busy ? "Procesando…" : <>{register ? "Crear cuenta" : "Ingresar"} <ArrowRight className="h-4 w-4" /></>}
          </button>
          <p className="mt-6 text-center text-sm text-slate-500">
            {register ? "¿Ya tienes cuenta?" : "¿No tienes cuenta?"}{" "}
            <button type="button" onClick={() => setRegister(!register)} className="font-bold text-emerald-700">
              {register ? "Iniciar sesión" : "Crear cuenta"}
            </button>
          </p>
          <p className="mt-5 text-center text-xs text-slate-400">
            Al continuar, aceptas revisar nuestros <Link className="font-semibold text-emerald-700" href="/terminos">términos de uso</Link> y la <Link className="font-semibold text-emerald-700" href="/privacidad">política de privacidad</Link>.
          </p>
        </form>
      </section>
    </main>
  );
}
