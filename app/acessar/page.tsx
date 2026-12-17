"use client";
import { useState } from "react";
import { api } from "../../lib/api";
export default function Page() {
  const [password, set] = useState(""), [res, setRes] = useState<{ name: string; first: string | null }>(), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr("");
    try { setRes(await api("reveal", { password })); set(""); } catch (x) { setErr((x as Error).message); }
    setBusy(false);
  }
  if (res) return <div className="card text-center space-y-4">
    <div className="pop text-8xl">🎁</div><p>VOCÊ TIROU…</p>
    <h1 className="pop text-4xl font-bold text-[#B52B35]">{res.name}</h1>
    <p>Agora é segredo! Não conte para ninguém quem você tirou. Feliz Natal!</p>
    {res.first && <p className="text-sm">Primeiro acesso com sua senha: {new Date(res.first).toLocaleString("pt-BR")}. Se não foi você, avise a família.</p>}
    <button className="btn alt" onClick={() => setRes(undefined)}>Sair</button>
  </div>;
  return <form onSubmit={go} className="card text-center space-y-4">
    <h1 className="text-3xl text-[#176B48]">Seu amigo secreto está esperando!</h1>
    <input type="password" aria-label="Digite sua senha" placeholder="Digite sua senha" maxLength={6} value={password} onChange={e => set(e.target.value)} required />
    <button className="btn" disabled={busy}>Descobrir meu amigo secreto</button>
    {err && <p role="alert" className="text-[#B52B35]">{err}</p>}
  </form>;
}
