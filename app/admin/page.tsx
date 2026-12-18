"use client";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";
type P = { id?: string; name: string; family_group: string | null; phone: string | null; sent_at?: string | null; access_logs?: unknown[] };
const empty: P = { name: "", family_group: "", phone: "" };
export default function Admin() {
  const [data, setData] = useState<{ people: P[]; status: string }>(), [form, setForm] = useState<P>(empty);
  const [login, setLogin] = useState({ email: "", password: "" }), [err, setErr] = useState(""), [ok, setOk] = useState(""), [msg, setMsg] = useState<{ url: string; name: string }>();
  const load = async () => setData(await api("list"));
  const run = async (f: () => Promise<unknown>, done = "") => { setErr(""); setOk(""); try { await f(); await load(); setOk(done); } catch (e) { const m = (e as Error).message; if (m === "Faça login") { setData(undefined); setErr("Seu login expirou. Entre de novo."); } else setErr(m); } };
  useEffect(() => { load().catch(() => {}); }, []);
  const alertBox = <>{err && <p role="alert" className="text-[#B52B35]">{err}</p>}{ok && <p role="status" className="text-[#176B48] font-semibold">{ok}</p>}</>;
  if (!data) return <form className="card space-y-3" onSubmit={e => { e.preventDefault(); run(() => api("login", login)); }}>
    <h1 className="text-2xl">Administração</h1>
    <input type="email" placeholder="E-mail" onChange={e => setLogin({ ...login, email: e.target.value })} />
    <input type="password" placeholder="Senha" onChange={e => setLogin({ ...login, password: e.target.value })} />
    <button className="btn">Entrar</button>{alertBox}
  </form>;
  const { people, status } = data, done = status === "done";
  const send = (p: P) => {
    if (p.sent_at && !confirm("A senha anterior deixará de funcionar. Gerar outra?")) return;
    run(async () => {
      const { code } = await api("password", { id: p.id });
      const text = `🎄 Olá, ${p.name.trim().split(" ")[0]}! O sorteio do Amigo Secreto da Família NATAL foi realizado!\n\nToque no link abaixo para descobrir quem você tirou:\n\n${location.origin}/acessar?c=${encodeURIComponent(code)}\n\nGuarde segredo e não encaminhe esta mensagem! 🤫🎁`;
      setMsg({ name: p.name, url: `https://wa.me/${p.phone ?? ""}?text=${encodeURIComponent(text)}` });
    });
  };
  return <div className="space-y-4">
    <h1 className="text-3xl text-[#176B48]">Painel do administrador</h1>
    <p>Inscritos: {people.length}. Famílias: {[...new Set(people.map(p => p.family_group).filter(Boolean))].join(", ")}. Status: {({ open: "inscrições abertas", closed: "inscrições encerradas", done: "sorteio realizado" } as Record<string, string>)[status]}.</p>
    <div className="flex flex-wrap gap-2">
      {!done && <button className="btn alt" onClick={() => run(() => api("status", { status: status === "open" ? "closed" : "open" }))}>{status === "open" ? "Encerrar inscrições" : "Reabrir inscrições"}</button>}
      {status === "closed" && <button className="btn" onClick={() => confirm("Sortear agora? Não dá para desfazer.") && run(() => api("draw"))}>Iniciar o sorteio</button>}
      {done && <button className="btn" onClick={() => confirm("Sortear de novo? O resultado atual será apagado e um novo sorteio será feito.") && confirm("Tem certeza? Avise a família para abrir o link de novo depois.") && run(() => api("redraw"), "Sorteio refeito! Os links já enviados continuam valendo e mostram o novo resultado.")}>Sortear de novo</button>}
      <button className="btn alt" onClick={() => navigator.clipboard.writeText(location.origin)}>Copiar endereço</button>
      <button className="btn alt" onClick={async () => { await api("logout"); setData(undefined); }}>Sair</button>
    </div>
    {alertBox}
    {msg && <a className="btn" target="_blank" rel="noreferrer" href={msg.url} onClick={() => setMsg(undefined)}>Abrir WhatsApp de {msg.name}</a>}
    <form className="card space-y-2" onSubmit={e => { e.preventDefault(); run(async () => { await api("save", form); setForm(empty); }, form.id ? `${form.name.trim()} foi salvo!` : `${form.name.trim()} foi adicionado!`); }}>
      <h2 className="text-xl">{form.id ? `Editando ${form.name}` : "Adicionar participante"}</h2>
      {status !== "open" && <p className="text-sm">Depois de encerrar as inscrições, dá para mudar o nome e o telefone, mas não a família nem incluir pessoas.</p>}
      {([["name", "Nome"], ["family_group", "Família (vazio = amigo; define a preferência do sorteio)"], ["phone", "Telefone com 55 + DDD"]] as const).map(([k, l]) =>
        <input key={k} placeholder={l} aria-label={l} value={form[k] ?? ""} disabled={status !== "open" && k === "family_group"} onChange={e => setForm({ ...form, [k]: e.target.value })} />)}
      {(form.id || status === "open") && <div className="flex gap-2">
        <button className="btn alt">{form.id ? "Salvar alterações" : "Adicionar participante"}</button>
        {form.id && <button type="button" className="btn" onClick={() => setForm(empty)}>Cancelar</button>}
      </div>}
    </form>
    <ul className="card divide-y">{people.map(p => <li key={p.id} className="py-3">
      <b>{p.name}</b> <span className="text-sm">{p.family_group ?? "Amigos"} {p.phone}</span>
      <div className="text-sm">{p.sent_at ? "Senha gerada para envio" : "Senha não enviada"}; {p.access_logs?.length ? "já acessou" : "ainda não acessou"}</div>
      <div className="flex gap-4 text-sm underline">
        <button onClick={() => { setForm(p); setOk(""); setErr(""); scrollTo({ top: 0, behavior: "smooth" }); }}>Editar</button>
        <button onClick={() => send(p)}>{p.sent_at ? "Reenviar" : "Enviar"} senha</button>
        {status === "open" && <button onClick={() => confirm(`Remover ${p.name}?`) && run(() => api("remove", { id: p.id }))}>Remover</button>}
      </div></li>)}</ul>
  </div>;
}
