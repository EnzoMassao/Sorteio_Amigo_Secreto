import Link from "next/link";
export const dynamic = "force-dynamic";
export default function Home() {
  const days = Math.max(0, Math.ceil((+new Date(process.env.NEXT_PUBLIC_CHRISTMAS_DATE ?? "2026-12-25T00:00:00-03:00") - Date.now()) / 864e5));
  return <div className="text-center space-y-6">
    <img src="/logo.svg" alt="" className="mx-auto w-40" />
    <h1 className="text-6xl font-bold text-[#176B48]">NATAL</h1>
    <h2 className="text-2xl">Amigo Secreto da Família</h2>
    <p className="text-lg font-semibold text-[#B52B35]">{days ? `Faltam ${days} ${days === 1 ? "dia" : "dias"} para o Natal ✨` : "Feliz Natal! ✨"}</p>
    <div className="card text-left space-y-3">
      <h2 className="text-xl text-center">Como descobrir quem você tirou</h2>
      <ol className="list-decimal list-inside space-y-2 text-lg">
        <li>Abra a mensagem do amigo secreto no WhatsApp.</li>
        <li>Toque no link azul da mensagem.</li>
        <li>O nome de quem você tirou aparece na tela.</li>
        <li>Guarde segredo! 🤫</li>
      </ol>
    </div>
    <p>Recebeu uma senha (6 letras e números) em vez do link?</p>
    <Link href="/acessar" className="btn btn-lg">Digitar minha senha</Link>
    <p><Link href="/admin" className="link text-sm">Área do organizador</Link></p>
  </div>;
}
