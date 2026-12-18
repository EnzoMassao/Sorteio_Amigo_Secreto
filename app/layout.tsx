import "./globals.css";
export const metadata = { title: "NATAL – Amigo Secreto da Família", description: "Descubra quem você tirou no amigo secreto da família." };
export const viewport = { themeColor: "#176B48" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body><div className="lights" aria-hidden="true" /><main className="mx-auto max-w-2xl p-4 py-8">{children}</main></body></html>;
}
