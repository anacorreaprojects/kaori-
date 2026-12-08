-- Execute no SQL Editor do Supabase antes de testar o carrinho.
ALTER TABLE public.orders
ADD COLUMN IF NOT EXISTS items jsonb NOT NULL DEFAULT '[]'::jsonb;
