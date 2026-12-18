"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { api } from "../../lib/api";
export default function Page() {
  const [password, set] = useState(""), [res, setRes] = useState<{ name: string; me: string; first: string | null }>(), [err, setErr] = useState(""), [busy, setBusy] = useState(false), [auto, setAuto] = useState(true), [viaLink, setViaLink] = useState(false);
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
  if (auto) return <div className="card text-center space-y-4" role="status">
    <img src="/logo.svg" alt="" className="pop mx-auto w-32" />
    <p className="text-2xl">Abrindo seu presente…</p>
  </div>;
  if (res) return <div className="card text-center space-y-5">
    <img src="/logo.svg" alt="" className="pop mx-auto w-28" />
    <p className="text-xl">Olá, <b>{res.me.trim().split(" ")[0]}</b>! Você tirou:</p>
    <h1 className="pop text-5xl sm:text-6xl font-bold text-[#B52B35] break-words">{res.name}</h1>
    <p className="text-lg">Agora é segredo! 🤫 Não conte para ninguém.</p>
    <p className="text-base">Esqueceu? É só tocar no mesmo link de novo para ver outra vez.</p>
    <p className="text-xl font-semibold text-[#176B48]">Feliz Natal! 🎄</p>
  </div>;
  if (viaLink && err) return <div className="card text-center space-y-5">
    <div className="text-7xl" aria-hidden="true">🔗</div>
    <h1 className="text-3xl text-[#176B48]">{err.startsWith("Muitas") ? "Espere um pouquinho" : "Este link não funciona mais"}</h1>
    <p className="text-lg">{err.startsWith("Muitas") ? "Muita gente tentou agora pela mesma internet. Espere 15 minutos e toque no link de novo." : "Talvez você tenha recebido um link mais novo. Procure a última mensagem do amigo secreto no WhatsApp ou peça um link novo para quem organizou."}</p>
    <button className="btn ghost" onClick={() => { setViaLink(false); setErr(""); }}>Tenho uma senha</button>
  </div>;
  return <form onSubmit={go} className="card text-center space-y-5">
    <img src="/logo.svg" alt="" className="mx-auto w-24" />
    <h1 className="text-3xl text-[#176B48]">Seu amigo secreto está esperando!</h1>
    <label className="block space-y-2 text-left">
      <span className="text-lg">Digite a senha que você recebeu (6 letras e números):</span>
      <input type="text" inputMode="text" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={6} value={password}
        onChange={e => set(e.target.value.toUpperCase().replace(/\s/g, ""))} required className="text-center text-2xl tracking-[.4em] uppercase" />
    </label>
    <button className="btn btn-lg w-full" disabled={busy || password.length < 6}>{busy ? "Abrindo…" : "Descobrir meu amigo secreto"}</button>
    {err && <p role="alert" className="text-lg text-[#B52B35]">{err === "Senha incorreta" ? "Essa senha não funcionou. Confira as letras e tente de novo." : err}</p>}
    <p><Link href="/" className="link">Voltar ao início</Link></p>
  </form>;
}
