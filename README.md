# NATAL – Amigo Secreto da Família

## 1. Supabase
Crie um projeto, execute `supabase/migrations/001.sql` no SQL Editor. Em Authentication, crie o usuário administrador e desative novos cadastros.

## 2. Variáveis
Copie `.env.example` para `.env.local` e preencha. Nunca use `NEXT_PUBLIC_` em chaves. Não troque `PASSWORD_PEPPER` depois de enviar senhas.

## 3. Local
`npm install`, `npm test` (Node 22.6+), `npm run dev`.

## 4. Vercel
Envie ao GitHub, importe na Vercel, cadastre as mesmas variáveis e publique.

## 5 a 7. Uso
Em `/admin`: cadastre/edite participantes e telefones → Encerrar inscrições → Iniciar o sorteio → "Enviar senha" → "Abrir WhatsApp". Envie pelo endereço publicado, não por localhost.
As senhas são geradas no momento do envio; reenviar cria outra.

## Limite do sigilo
O painel não mostra pares, mas quem envia as senhas pode vê-las no WhatsApp, e quem controla o Supabase pode ler a tabela `assignments`.
Para reduzir o risco, deixe Supabase/Vercel com alguém de confiança. A tela de resultado mostra o primeiro acesso, o que ajuda a perceber uso indevido da senha.
