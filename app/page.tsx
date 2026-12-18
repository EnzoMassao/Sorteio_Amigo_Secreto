import Link from "next/link";
export const dynamic = "force-dynamic";
export default function Home() {
  const days = Math.max(0, Math.ceil((+new Date(process.env.NEXT_PUBLIC_CHRISTMAS_DATE ?? "2026-12-25T00:00:00-03:00") - Date.now()) / 864e5));
  return <div className="text-center space-y-6">
    <img src="/logo.svg" alt="" className="mx-auto w-40" />
    <h1 className="text-6xl font-bold text-[#176B48]">NATAL</h1>
    <h2 className="text-2xl">Amigo Secreto da Família</h2>
    <p>“Descubra quem você tirou!”</p>
    <Link href="/acessar" className="btn">Acessar meu amigo secreto</Link>
    <p className="text-[#B52B35]">{days ? `Dias até o Natal: ${days} ✨` : "Feliz Natal! ✨"}</p>
    <ol className="card list-decimal list-inside text-left space-y-2">
      <li>Toque no link que você recebeu no WhatsApp.</li><li>Descubra quem você tirou.</li><li>Guarde segredo!</li>
    </ol>
    <Link href="/admin" className="text-sm underline">Administração</Link>
  </div>;
}
