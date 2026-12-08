-- Execute no SQL Editor do Supabase após conferir o schema atual de public.leads.
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS email_verificado boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS public.lead_email_otp_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  code_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 5),
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS otp_lead_created_idx ON public.lead_email_otp_challenges(lead_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid NOT NULL REFERENCES public.leads(id),
  product_id text NOT NULL,
  product_name text NOT NULL,
  amount numeric(10,2) NOT NULL CHECK (amount > 0),
  status text NOT NULL DEFAULT 'PENDENTE' CHECK (status IN ('PENDENTE','PAGO','CANCELADO')),
  mp_preference_id text,
  mp_payment_id text UNIQUE,
  confirmation_sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS orders_created_idx ON public.orders(created_at DESC);

ALTER TABLE public.lead_email_otp_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
-- Acesso às tabelas é feito exclusivamente pelo backend usando a chave secreta do Supabase.
