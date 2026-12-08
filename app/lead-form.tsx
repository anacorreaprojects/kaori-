"use client";

import { useState, type FormEvent } from "react";

export default function LeadForm() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [leadId, setLeadId] = useState("");
  const [codigo, setCodigo] = useState("");
  const [etapa, setEtapa] = useState<"cadastro" | "otp" | "compra">("cadastro");
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function requisicao(url: string, body: object) {
    const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.erro || "Não foi possível concluir a operação.");
    return result;
  }

  async function enviarFormulario(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setMensagem(""); setCarregando(true);
    try {
      const result = await requisicao("/api/leads", { nome, email, whatsapp });
      const id = result.lead?.id;
      if (!id) throw new Error("Cadastro criado, mas não foi possível identificar o cliente.");
      setLeadId(id);
      await requisicao("/api/email/send-code", { leadId: id });
      setEtapa("otp"); setMensagem("Enviamos um código de seis dígitos para seu e-mail.");
    } catch (error) { setMensagem(error instanceof Error ? error.message : "Erro no cadastro."); }
    finally { setCarregando(false); }
  }

  async function verificarCodigo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setCarregando(true); setMensagem("");
    try { await requisicao("/api/email/verify", { leadId, code: codigo }); setEtapa("compra"); setMensagem("E-mail verificado! Confira seu carrinho para continuar."); }
    catch (error) { setMensagem(error instanceof Error ? error.message : "Código inválido."); }
    finally { setCarregando(false); }
  }

  async function iniciarCompra(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setCarregando(true); setMensagem("");
    try {
      let items: { productId: string; quantity: number }[] = [];
      try {
        const savedCart = localStorage.getItem("kaori-cart");
        items = savedCart ? JSON.parse(savedCart) : [];
      } catch {
        throw new Error("Não foi possível ler seu carrinho. Atualize a página e tente novamente.");
      }
      if (!Array.isArray(items) || items.length === 0) {
        throw new Error("Seu carrinho está vazio. Volte à coleção e adicione pelo menos um buquê.");
      }
      const result = await requisicao("/api/payments", { leadId, items });
      const url = result.sandboxCheckoutUrl || result.checkoutUrl;
      if (!url) throw new Error("O checkout não retornou um endereço de pagamento.");
      window.location.assign(url);
    } catch (error) { setMensagem(error instanceof Error ? error.message : "Erro ao iniciar pagamento."); }
    finally { setCarregando(false); }
  }

  return (
    <section id="cadastro" className="bg-[#ADADAD] px-6 py-16 md:px-16">
      <div className="mx-auto max-w-xl">
        <p className="text-center text-sm uppercase tracking-[0.2em] text-[#000080]">Fique por dentro</p>
        <h2 className="mt-3 text-center text-3xl font-semibold">{etapa === "cadastro" ? "Receba novidades da Kaori" : etapa === "otp" ? "Confirme seu e-mail" : "Escolha seu buquê"}</h2>
        <p className="mt-4 text-center leading-7 text-[#333333]">{etapa === "cadastro" ? "Cadastre seus dados para conhecer nossas coleções e comprar com segurança." : etapa === "otp" ? `Enviamos um código temporário para ${email}.` : "Seu e-mail está verificado. O pagamento será processado pelo Mercado Pago."}</p>
        {etapa === "cadastro" && <form onSubmit={enviarFormulario} className="mt-8 space-y-4 rounded-3xl border border-[#BFE9FF] bg-[#D0D0D0] p-6 shadow-[0_12px_35px_rgba(17,17,17,0.08)] md:p-8">
          <label className="block text-sm font-medium">Nome completo<input required minLength={2} maxLength={100} autoComplete="name" value={nome} onChange={e => setNome(e.target.value)} className="mt-2 w-full rounded-xl border border-[#9BBDCC] px-4 py-3" placeholder="Digite seu nome" /></label>
          <label className="block text-sm font-medium">E-mail<input required type="email" maxLength={254} autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-[#9BBDCC] px-4 py-3" placeholder="voce@exemplo.com" /></label>
          <label className="block text-sm font-medium">WhatsApp com DDD<input required type="tel" autoComplete="tel" value={whatsapp} onChange={e => setWhatsapp(e.target.value)} className="mt-2 w-full rounded-xl border border-[#9BBDCC] px-4 py-3" placeholder="(92) 99999-9999" /></label>
          <button disabled={carregando} className="w-full rounded-full bg-[#000080] px-6 py-4 font-medium text-white disabled:opacity-60">{carregando ? "Enviando..." : "Cadastrar e verificar e-mail"}</button>
        </form>}
        {etapa === "otp" && <form onSubmit={verificarCodigo} className="mt-8 space-y-4 rounded-3xl border border-[#BFE9FF] bg-[#D0D0D0] p-6 shadow-[0_12px_35px_rgba(17,17,17,0.08)] md:p-8">
          <label className="block text-sm font-medium">Código de 6 dígitos<input required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={codigo} onChange={e => setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6))} className="mt-2 w-full rounded-xl border border-[#9BBDCC] px-4 py-3 text-center text-2xl tracking-[0.5em]" placeholder="000000" /></label>
          <button disabled={carregando} className="w-full rounded-full bg-[#000080] px-6 py-4 text-white disabled:opacity-60">{carregando ? "Verificando..." : "Verificar e-mail"}</button>
          <button type="button" disabled={carregando} onClick={async () => { setCarregando(true); try { await requisicao("/api/email/send-code", { leadId }); setMensagem("Novo código enviado."); } catch (e) { setMensagem(e instanceof Error ? e.message : "Erro ao reenviar."); } finally { setCarregando(false); } }} className="w-full text-sm underline">Reenviar código</button>
        </form>}
        {etapa === "compra" && <form onSubmit={iniciarCompra} className="mt-8 space-y-4 rounded-3xl border border-[#BFE9FF] bg-[#D0D0D0] p-6 shadow-[0_12px_35px_rgba(17,17,17,0.08)] md:p-8">
          <p className="text-sm leading-6 text-[#333333]">Seu e-mail foi confirmado. O pagamento incluirá todos os produtos e quantidades do seu carrinho. Confira os itens na seção “Seu carrinho” antes de continuar.</p>
          <button disabled={carregando} className="w-full rounded-full bg-[#000080] px-6 py-4 text-white disabled:opacity-60">{carregando ? "Preparando pagamento..." : "Pagar meu carrinho"}</button>
        </form>}
        <p aria-live="polite" role="status" className="mt-4 text-center text-sm">{mensagem}</p>
        <p className="mt-3 text-xs leading-5 text-[#333333]">Seus dados serão utilizados para processar o cadastro e a compra.</p>
      </div>
    </section>
  );
}
