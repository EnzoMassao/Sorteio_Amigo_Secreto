"use client";
import { useState, useEffect, useRef } from "react";
import { api } from "../../lib/api";
export default function Page() {
  const [password, set] = useState(""), [res, setRes] = useState<{ name: string; first: string | null }>(), [err, setErr] = useState(""), [busy, setBusy] = useState(false), [auto, setAuto] = useState(true), [viaLink, setViaLink] = useState(false);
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
    if (c) { setViaLink(true); reveal(c).finally(() => setAuto(false)); } else setAuto(false);
  }, []);
  function go(e: React.FormEvent) { e.preventDefault(); reveal(password); }
  if (auto) return <div className="card text-center space-y-4">
    <img src="/logo.svg" alt="" className="pop mx-auto w-32" /><p className="text-lg">Abrindo seu presente…</p>
  </div>;
  if (viaLink && err && !res) return <div className="card text-center space-y-4">
    <div className="text-7xl">🔗</div>
    <h1 className="text-3xl text-[#176B48]">Este link não funciona mais</h1>
    <p className="text-lg">{err.startsWith("Muitas") ? "Muita gente tentou agora pela mesma internet. Espere 15 minutos e toque no link de novo." : "Talvez você tenha recebido um link mais novo. Procure a última mensagem do amigo secreto no WhatsApp ou peça um link novo para quem organizou."}</p>
    <button className="btn alt" onClick={() => { setViaLink(false); setErr(""); }}>Tenho uma senha</button>
  </div>;
  if (res) return <div className="card text-center space-y-4">
    <img src="/logo.svg" alt="" className="pop mx-auto w-32" /><p className="text-lg">VOCÊ TIROU…</p>
    <h1 className="pop text-5xl font-bold text-[#B52B35]">{res.name}</h1>
    <p>Agora é segredo! Não conte para ninguém quem você tirou. Feliz Natal!</p>
  </div>;
  return <form onSubmit={go} className="card text-center space-y-4">
    <h1 className="text-3xl text-[#176B48]">Seu amigo secreto está esperando!</h1>
    <input type="password" aria-label="Digite sua senha" placeholder="Digite sua senha" maxLength={6} value={password} onChange={e => set(e.target.value)} required />
    <button className="btn" disabled={busy}>Descobrir meu amigo secreto</button>
    {err && <p role="alert" className="text-[#B52B35]">{err}</p>}
  </form>;
}
