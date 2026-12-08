# Kaori 🌷 — Landing page de vendas

Aplicação full stack para apresentar buquês, cadastrar leads, verificar e-mail por OTP e iniciar pagamentos pelo Mercado Pago.

## Tecnologias
- Next.js 16 / React 19 / TypeScript
- Supabase (PostgreSQL)
- Mercado Pago Checkout Pro (credenciais de teste)
- Resend para envio de e-mails
- Docker / Docker Compose / GitHub Actions

## Requisitos
- Node.js 22 ou superior
- Projeto Supabase
- Credenciais de teste do Mercado Pago
- Conta Resend e domínio/remetente autorizado para e-mail

## Configuração
1. Instale dependências: `npm ci`.
2. Copie `.env.example` para `.env.local`.
3. Preencha as variáveis com credenciais próprias. Nunca publique `.env.local`.
4. No SQL Editor do Supabase, execute `supabase/migrations/001_checkout_kaori.sql`.
5. Execute `npm run dev`.

## Variáveis de ambiente
Veja `.env.example`: URL e chave secreta do Supabase, Access Token de teste do Mercado Pago, URL pública do site, chave do Resend, remetente, segredo OTP e chave administrativa.

## Fluxo implementado
- Cadastro do lead em `POST /api/leads`.
- Envio de OTP em `POST /api/email/send-code`.
- Verificação de OTP em `POST /api/email/verify`.
- Criação de pedido e preferência em `POST /api/payments`.
- Notificação do Mercado Pago em `POST /api/webhooks/mercadopago`.
- Consulta administrativa de pedidos em `GET /api/orders`, protegida pelo cabeçalho `x-admin-key`.

O preço do produto é determinado no servidor (`lib/products.ts`), não pelo navegador. O pedido só muda para PAGO após consulta do pagamento no Mercado Pago pelo webhook. A página de retorno nunca confirma pagamento sozinha.

## Docker
`docker compose up --build` inicia a aplicação na porta 3000. O arquivo `.env.local` deve existir localmente.

## Testes e qualidade
- `npm run lint`
- `npm run test`
- `npm run build`

O workflow `.github/workflows/ci.yml` executa lint, testes e build em push e pull request.

## Limitações e tarefas antes de produção
- Configure Resend e remetente verificado; o envio de OTP e confirmação depende disso.
- Configure `NEXT_PUBLIC_SITE_URL` com URL HTTPS pública para receber webhooks fora do localhost.
- Configure credenciais de teste e contas de comprador/vendedor de teste no Mercado Pago.
- A validação criptográfica da assinatura do webhook do Mercado Pago ainda deve ser adicionada antes de produção; o endpoint consulta a API de pagamentos e confere valor e referência externa.
- O painel administrativo visual, dashboard, Google Analytics, Microsoft Clarity, Discord alerts, PDF de comprovante, proteção contra abuso/rate limiting e testes de integração ainda precisam ser concluídos.
- Antes de publicar, revisar RLS, políticas do banco, autenticação administrativa e política de privacidade.
