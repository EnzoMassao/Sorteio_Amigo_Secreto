"use client";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";
type P = { id?: string; name: string; family_group: string | null; phone: string | null; sent_at?: string | null; access_logs?: unknown[] };
const empty: P = { name: "", family_group: "", phone: "" };
const fmt = (ph: string | null) => ph ? ph.replace(/^55(\d{2})(\d{4,5})(\d{4})$/, "($1) $2-$3") : "sem telefone";
export default function Admin() {
  const [data, setData] = useState<{ people: P[]; status: string; completedAt: string | null; needsRedraw?: boolean }>(), [form, setForm] = useState<P>(empty), [q, setQ] = useState("");
  const [login, setLogin] = useState({ email: "", password: "" }), [err, setErr] = useState(""), [ok, setOk] = useState(""), [msg, setMsg] = useState<{ url: string; name: string; text: string }>();
  const load = async () => setData(await api("list"));
  const run = async (f: () => Promise<unknown>, done = "") => { setErr(""); setOk(""); try { await f(); await load(); setOk(done); } catch (e) { const m = (e as Error).message; if (m === "Faça login") { setData(undefined); setErr("Seu login expirou. Entre de novo."); } else setErr(m); } };
  useEffect(() => { load().catch(() => {}); }, []);
  const alertBox = <>{err && <p role="alert" className="text-lg text-[#B52B35]">{err}</p>}{ok && <p role="status" className="text-lg text-[#176B48] font-semibold">{ok}</p>}</>;
  if (!data) return <form className="card space-y-4" onSubmit={e => { e.preventDefault(); run(() => api("login", login)); }}>
    <h1 className="text-3xl text-[#176B48]">Área do organizador</h1>
    <label className="block space-y-1"><span>E-mail</span><input type="email" autoComplete="username" onChange={e => setLogin({ ...login, email: e.target.value })} /></label>
    <label className="block space-y-1"><span>Senha</span><input type="password" autoComplete="current-password" onChange={e => setLogin({ ...login, password: e.target.value })} /></label>
    <button className="btn btn-lg w-full">Entrar</button>{alertBox}
  </form>;
  const { people, status } = data, done = status === "done";
  const sent = people.filter(p => p.sent_at).length, seen = people.filter(p => p.access_logs?.length).length;
  const shown = people.filter(p => (p.name + " " + (p.family_group ?? "")).toLowerCase().includes(q.trim().toLowerCase()));
  const edit = (p: P) => { setForm(p); setOk(""); setErr(""); document.getElementById("form")?.scrollIntoView({ behavior: "smooth" }); };
  const send = (p: P) => {
    if (!p.phone) { edit(p); setErr(`Cadastre o telefone de ${p.name} primeiro.`); return; }
    if (p.sent_at && !confirm(`Gerar um link novo para ${p.name}? O link enviado antes vai parar de funcionar.`)) return;
    run(async () => {
      const { code } = await api("password", { id: p.id });
      const text = `Olá, ${p.name.trim().split(" ")[0]}! O sorteio do Amigo Secreto da Família NATAL foi realizado!\n\nToque no link abaixo para descobrir quem você tirou:\n\nhttps://sorteio-amigo-secreto-pi.vercel.app/acessar?c=${encodeURIComponent(code)}\n\nGuarde segredo e não encaminhe esta mensagem. Feliz Natal!`;
      setMsg({ name: p.name, text, url: `https://api.whatsapp.com/send?phone=${p.phone}&text=${encodeURIComponent(text)}` });
    });
  };
  return <div className="space-y-5">
    <h1 className="text-3xl text-[#176B48]">Painel do organizador</h1>
    <div className="card grid gap-2 sm:grid-cols-3 text-center">
      <div><div className="text-3xl font-bold">{people.length}</div><div className="text-sm">participantes</div></div>
      <div><div className="text-3xl font-bold">{sent}</div><div className="text-sm">links enviados</div></div>
      <div><div className="text-3xl font-bold text-[#176B48]">{seen}</div><div className="text-sm">já viram quem tiraram</div></div>
      <p className="sm:col-span-3 text-sm">Status: <b>{({ open: "inscrições abertas", closed: "inscrições encerradas", done: "sorteio realizado" } as Record<string, string>)[status]}</b>{data.completedAt && <> em {new Date(data.completedAt).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</>}</p>
    </div>
    <div className="flex flex-wrap gap-2">
      {!done && <button className="btn alt" onClick={() => run(() => api("status", { status: status === "open" ? "closed" : "open" }))}>{status === "open" ? "Encerrar inscrições" : "Reabrir inscrições"}</button>}
      {status === "closed" && <button className="btn" onClick={() => confirm("Sortear agora?") && run(() => api("draw"), "Sorteio realizado! Agora envie os links.")}>Iniciar o sorteio</button>}
      {done && <button className="btn" onClick={() => confirm("Sortear de novo? O resultado atual será apagado e um novo sorteio será feito.") && confirm("Tem certeza? Os links já enviados vão parar de funcionar e você vai precisar enviar um link novo para cada pessoa.") && run(() => api("redraw"), "Sorteio refeito! Agora envie um link novo para cada pessoa.")}>Sortear de novo</button>}
      <button className="btn ghost" onClick={async () => { await api("logout"); setData(undefined); }}>Sair</button>
    </div>
    {alertBox}
    {data.needsRedraw && <div className="card space-y-2 border-2 border-[#B52B35]" role="alert">
      <p className="text-lg font-semibold text-[#B52B35]">A lista mudou depois do sorteio.</p>
      <p>Quem entrou agora ainda não tem amigo secreto. Aperte <b>Sortear de novo</b> para incluir todo mundo e depois envie um link novo para cada pessoa.</p>
    </div>}
    {msg && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setMsg(undefined)}>
      <div role="dialog" aria-modal="true" aria-label={`Enviar link de ${msg.name}`} className="card w-full max-w-sm space-y-4 text-center shadow-xl" onClick={e => e.stopPropagation()}>
        <p className="text-lg">Link de <b>{msg.name}</b> pronto!</p>
        <a className="btn alt w-full text-lg" target="_blank" rel="noreferrer" href={msg.url} onClick={() => setTimeout(() => setMsg(undefined), 500)}>Enviar pelo WhatsApp</a>
        <button className="btn ghost w-full" onClick={() => { navigator.clipboard.writeText(msg.text); setMsg(undefined); setOk(`Mensagem de ${msg.name} copiada! Cole em qualquer conversa.`); }}>Copiar mensagem</button>
        <button className="link" onClick={() => setMsg(undefined)}>Fechar</button>
      </div>
    </div>}
    <form id="form" className="card space-y-3" onSubmit={e => { e.preventDefault(); run(async () => { await api("save", form); setForm(empty); }, form.id ? `${form.name.trim()} foi salvo!` : done ? `${form.name.trim()} foi adicionado! Agora aperte Sortear de novo para incluir no sorteio.` : `${form.name.trim()} foi adicionado!`); }}>
      <h2 className="text-xl">{form.id ? `Editando ${form.name}` : "Adicionar participante"}</h2>
      {status !== "open" && <p className="text-sm">{form.id ? "Depois de encerrar as inscrições, dá para mudar o nome e o telefone, mas não a família." : "Quem você adicionar agora só entra no sorteio depois de apertar Sortear de novo."}</p>}
      {([["name", "Nome"], ["family_group", "Família (deixe vazio para amigos de fora)"], ["phone", "Telefone com 55 + DDD, só números"]] as const).map(([k, l]) =>
        <label key={k} className="block space-y-1"><span className="text-sm">{l}</span>
          <input inputMode={k === "phone" ? "tel" : "text"} value={form[k] ?? ""} disabled={status !== "open" && !!form.id && k === "family_group"} onChange={e => setForm({ ...form, [k]: e.target.value })} /></label>)}
      {<div className="flex flex-wrap gap-2">
        <button className="btn alt">{form.id ? "Salvar alterações" : "Adicionar participante"}</button>
        {form.id && <button type="button" className="btn ghost" onClick={() => setForm(empty)}>Cancelar</button>}
      </div>}
    </form>
    <div className="card space-y-3">
      <label className="block space-y-1"><span className="text-sm">Procurar pelo nome ou família</span><input type="search" value={q} onChange={e => setQ(e.target.value)} /></label>
      <ul className="divide-y">{shown.map(p => <li key={p.id} className="py-3 space-y-1">
        <div><b className="text-lg">{p.name}</b> <span className="text-sm">· {p.family_group ?? "Amigos"} · {fmt(p.phone)}</span></div>
        <div>{p.access_logs?.length ? <span className="tag bg-[#176B4822] text-[#176B48]">✓ já viu</span>
          : p.sent_at ? <span className="tag bg-[#D8AF5533] text-[#7A5B12]">link enviado, ainda não viu</span>
          : <span className="tag bg-[#B52B3518] text-[#B52B35]">link não enviado</span>}</div>
        <div className="flex flex-wrap gap-3">
          <button className="link" onClick={() => edit(p)}>Editar</button>
          {done && <button className="link" onClick={() => send(p)}>{p.sent_at ? "Enviar link novo" : "Enviar link"}</button>}
          {status === "open" && <button className="link" onClick={() => confirm(`Remover ${p.name}?`) && run(() => api("remove", { id: p.id }))}>Remover</button>}
        </div></li>)}
        {!shown.length && <li className="py-3">Ninguém encontrado.</li>}</ul>
    </div>
  </div>;
}
