"use client";
import { useState, useEffect, useRef } from "react";
import { api } from "../../lib/api";
export default function Page() {
  const [password, set] = useState(""), [res, setRes] = useState<{ name: string; first: string | null }>(), [err, setErr] = useState(""), [busy, setBusy] = useState(false), [auto, setAuto] = useState(true);
  const started = useRef(false);
  async function reveal(code: string) {
    setBusy(true); setErr("");
    try { setRes(await api("reveal", { password: code })); set(""); } catch (x) { setErr((x as Error).message); }
    setBusy(false);
  }
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const c = new URLSearchParams(location.search).get("c");
    if (c) reveal(c).finally(() => setAuto(false)); else setAuto(false);
  }, []);
  function go(e: React.FormEvent) { e.preventDefault(); reveal(password); }
  if (auto) return <div className="card text-center space-y-4">
    <div className="pop text-8xl">🎁</div><p>Abrindo seu presente…</p>
  </div>;
  if (res) return <div className="card text-center space-y-4">
    <div className="pop text-8xl">🎁</div><p>VOCÊ TIROU…</p>
    <h1 className="pop text-4xl font-bold text-[#B52B35]">{res.name}</h1>
    <p>Agora é segredo! Não conte para ninguém quem você tirou. Feliz Natal!</p>
  </div>;
  return <form onSubmit={go} className="card text-center space-y-4">
    <h1 className="text-3xl text-[#176B48]">Seu amigo secreto está esperando!</h1>
    <input type="password" aria-label="Digite sua senha" placeholder="Digite sua senha" maxLength={6} value={password} onChange={e => set(e.target.value)} required />
    <button className="btn" disabled={busy}>Descobrir meu amigo secreto</button>
    {err && <p role="alert" className="text-[#B52B35]">{err}</p>}
  </form>;
}
