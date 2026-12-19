import { createClient } from "@supabase/supabase-js";
import { createHmac, randomInt } from "node:crypto";
import { cookies } from "next/headers";
import { draw } from "../../../lib/draw";

const env = (k: string) => { const v = process.env[k]; if (!v) throw new Error("Falta " + k); return v; };
const client = (key: string) => createClient(env("SUPABASE_URL"), env(key), { auth: { persistSession: false } });
const db = () => client("SUPABASE_SERVICE_ROLE_KEY");
const hash = (s: string) => createHmac("sha256", env("PASSWORD_PEPPER")).update(s).digest("hex");
const ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const json = (d: unknown, status = 200) => Response.json(d, { status, headers: { "Cache-Control": "no-store" } });
const ok = <T extends { error: any }>(r: T) => { if (r.error) throw new Error(r.error.message); return r; };

async function isAdmin() {
  const token = (await cookies()).get("adm")?.value;
  if (!token) return false;
  const { data } = await client("SUPABASE_ANON_KEY").auth.getUser(token);
  return data.user?.email === env("ADMIN_EMAIL");
}

// conta só as tentativas erradas, para a família toda poder abrir os links pelo mesmo Wi-Fi
const since = () => new Date(Date.now() - 15 * 60e3).toISOString();
async function blocked(ip: string) {
  const { count } = ok(await db().from("login_attempts").select("*", { count: "exact", head: true }).eq("ip", ip).gte("at", since()));
  return (count ?? 99) >= 10;
}
async function fail(ip: string) { ok(await db().from("login_attempts").insert({ ip })); }

export async function POST(req: Request, { params }: { params: Promise<{ action: string }> }) {
  try {
    const { action } = await params;
    const origin = req.headers.get("origin");
    if (origin && new URL(origin).host !== req.headers.get("host")) return json({ error: "Origem inválida" }, 403);
    const b = await req.json().catch(() => ({}));
    const s = db();
    const ip = req.headers.get("x-real-ip") ?? "local";

    if (action === "reveal") {
      if (await blocked(ip)) return json({ error: "Muitas tentativas. Aguarde 15 minutos." }, 429);
      const code = String(b.password ?? "").trim().toUpperCase();
      const { data: me } = ok(await s.from("participants").select("id,name").eq("password_hash", hash(code)).maybeSingle());
      if (!me) { await fail(ip); return json({ error: "Senha incorreta" }, 401); }
      const { data: a } = ok(await s.from("assignments").select("receiver_id").eq("giver_id", me.id).maybeSingle());
      if (!a) return json({ error: "O sorteio ainda não foi realizado" }, 409);
      const { data: r } = ok(await s.from("participants").select("name").eq("id", a.receiver_id).single());
      const { data: prev } = ok(await s.from("access_logs").select("accessed_at").eq("participant_id", me.id).order("accessed_at").limit(1));
      ok(await s.from("access_logs").insert({ participant_id: me.id }));
      return json({ name: r!.name, me: me.name, first: prev?.[0]?.accessed_at ?? null });
    }

    if (action === "login") {
      if (await blocked("adm:" + ip)) return json({ error: "Muitas tentativas. Aguarde 15 minutos." }, 429);
      const { data } = await client("SUPABASE_ANON_KEY").auth.signInWithPassword({ email: String(b.email), password: String(b.password) });
      if (!data.session || data.user.email !== env("ADMIN_EMAIL")) { await fail("adm:" + ip); return json({ error: "Login inválido" }, 401); }
      (await cookies()).set("adm", data.session.access_token, { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", maxAge: 3600, path: "/" });
      return json({});
    }
    if (action === "logout") { (await cookies()).delete("adm"); return json({}); }
    if (!(await isAdmin())) return json({ error: "Faça login" }, 401);

    if (action === "list") {
      const { data: people } = ok(await s.from("participants").select("id,name,family_group,phone,sent_at,access_logs(accessed_at)").order("family_group").order("name"));
      const { data: d } = ok(await s.from("draws").select("status,completed_at").single());
      const { count: drawn } = ok(await s.from("assignments").select("*", { count: "exact", head: true }));
      return json({ people, status: d!.status, completedAt: d!.completed_at, needsRedraw: d!.status === "done" && drawn !== people!.length });
    }
    if (action === "save") {
      const row = { name: String(b.name ?? "").trim(), family_group: b.family_group?.trim() || null, phone: String(b.phone ?? "").replace(/\D/g, "") || null };
      if (!row.name) return json({ error: "Informe o nome" }, 400);
      const { data: d } = ok(await s.from("draws").select("status").single());
      if (!b.id) {
        if (d!.status === "open") { ok(await s.from("participants").insert(row)); return json({}); }
        // incluir depois do sorteio: a trava do banco só aceita com inscrições abertas; reabre por um instante
        ok(await s.from("draws").update({ status: "open" }).eq("id", 1));
        try { ok(await s.from("participants").insert(row)); }
        finally { await s.from("draws").update({ status: d!.status }).eq("id", 1); }
        return json({});
      }
      // depois de encerrar as inscrições, nome e telefone ainda podem mudar; a família não
      if (d!.status === "open") { ok(await s.from("participants").update(row).eq("id", b.id)); return json({}); }
      const { data: cur } = ok(await s.from("participants").select("name,family_group").eq("id", b.id).single());
      if ((cur!.family_group ?? null) !== row.family_group) return json({ error: "Depois de encerrar as inscrições, a família não pode mudar. Nome e telefone podem." }, 400);
      ok(await s.from("participants").update({ phone: row.phone }).eq("id", b.id));
      if (cur!.name !== row.name) {
        // a trava do banco bloqueia troca de nome fora das inscrições; reabre só por um instante e volta ao status anterior
        ok(await s.from("draws").update({ status: "open" }).eq("id", 1));
        try { ok(await s.from("participants").update({ name: row.name }).eq("id", b.id)); }
        finally { await s.from("draws").update({ status: d!.status }).eq("id", 1); }
      }
      return json({});
    }
    if (action === "remove") { ok(await s.from("participants").delete().eq("id", b.id)); return json({}); }
    if (action === "status") {
      if (!["open", "closed"].includes(b.status)) return json({ error: "Status inválido" }, 400);
      ok(await s.from("draws").update({ status: b.status }).eq("id", 1).neq("status", "done"));
      return json({});
    }
    if (action === "draw") {
      const { data } = ok(await s.from("participants").select("id,family_group"));
      ok(await s.rpc("run_draw", { pairs: draw(data!) }));
      return json({});
    }
    if (action === "redraw") {
      // apaga o resultado atual e sorteia de novo
      ok(await s.from("access_logs").delete().gte("id", 0));
      ok(await s.from("assignments").delete().gte("id", 0));
      // os links antigos deixam de valer: todos voltam para "link não enviado"
      ok(await s.from("participants").update({ sent_at: null, password_hash: null }).not("id", "is", null));
      ok(await s.from("draws").update({ status: "closed", completed_at: null }).eq("id", 1));
      const { data } = ok(await s.from("participants").select("id,family_group"));
      ok(await s.rpc("run_draw", { pairs: draw(data!) }));
      return json({});
    }
    if (action === "password") {
      // gera uma senha nova a cada envio; o texto puro não é armazenado
      const code = Array.from({ length: 6 }, () => ABC[randomInt(ABC.length)]).join("");
      ok(await s.from("participants").update({ password_hash: hash(code), sent_at: new Date().toISOString() }).eq("id", b.id));
      return json({ code });
    }
    return json({ error: "Ação desconhecida" }, 404);
  } catch (e) {
    console.error((e as Error).message);
    return json({ error: "Não foi possível concluir. Confira a configuração e o status das inscrições." }, 500);
  }
}
