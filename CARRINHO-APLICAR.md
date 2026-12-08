# Atualização do carrinho Kaori

Esta atualização adiciona carrinho persistente no navegador, controle de quantidades, remoção de itens, cálculo do total e envio dos itens para o checkout do Mercado Pago. O backend recalcula os preços usando o catálogo do servidor; não confia nos valores enviados pelo navegador.

## Arquivos para copiar/substituir no projeto atual

- `app/page.tsx`
- `app/product-catalog.tsx` (arquivo novo)
- `app/lead-form.tsx`
- `app/api/payments/route.ts`
- `lib/products.ts`

Não substitua `.env.local`, `node_modules`, `.git` nem `app/checkout/page.tsx`.

## Etapa obrigatória no Supabase

Antes de testar o checkout, abra o projeto Supabase → SQL Editor → New query e execute todo o conteúdo de:

`supabase/migrations/002_order_items.sql`

Isso adiciona a coluna JSON `items` à tabela `orders`, necessária para guardar os produtos e quantidades de cada pedido. A migration é aditiva e preserva os pedidos existentes.

## Teste

1. Reinicie o Next.js (`Ctrl+C`, depois `npm run dev`).
2. Adicione dois ou mais buquês, altere quantidades e remova um item.
3. Atualize a página e confirme que o carrinho continua preenchido.
4. Faça o cadastro e a verificação de e-mail.
5. Só então teste a criação do checkout. O Mercado Pago recebe todos os itens e quantidades.

O checkout real ainda depende de `MERCADO_PAGO_ACCESS_TOKEN` e `NEXT_PUBLIC_SITE_URL` válidos. Não compartilhe suas chaves.
