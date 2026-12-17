import "./globals.css";
export const metadata = { title: "NATAL – Amigo Secreto da Família" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body><div className="lights" /><main className="mx-auto max-w-2xl p-4 py-10">{children}</main></body></html>;
}
