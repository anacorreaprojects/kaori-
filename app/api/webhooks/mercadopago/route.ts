import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { sendEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const paymentId = body?.data?.id ?? body?.id;
    if (!paymentId) return NextResponse.json({ received: true });
    const token = process.env.MERCADO_PAGO_ACCESS_TOKEN;
    if (!token) throw new Error("Access token ausente.");
    const response = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(String(paymentId))}`, { headers: { Authorization: `Bearer ${token}` } });
    const payment = await response.json();
    if (!response.ok) throw new Error("Não foi possível consultar pagamento.");
    const orderId = payment.external_reference;
    if (!orderId) return NextResponse.json({ received: true });
    const { data: order } = await supabaseAdmin.from("orders").select("id,status,amount,product_name,lead_id,confirmation_sent_at").eq("id", orderId).single();
    if (!order) return NextResponse.json({ received: true });
    if (order.status === "PAGO") return NextResponse.json({ received: true });
    if (order.status === "PAGO") return NextResponse.json({ received: true });
    const approved = payment.status === "approved" && Number(payment.transaction_amount) === Number(order.amount);
    const status = approved ? "PAGO" : ["rejected", "cancelled", "refunded", "charged_back"].includes(payment.status) ? "CANCELADO" : "PENDENTE";
    if (order.status !== status) await supabaseAdmin.from("orders").update({ status, mp_payment_id: String(payment.id), updated_at: new Date().toISOString() }).eq("id", order.id);
    if (approved && !order.confirmation_sent_at) {
      const { data: lead } = await supabaseAdmin.from("leads").select("nome,email").eq("id", order.lead_id).single();
      if (lead) {
        await sendEmail(lead.email, "Compra confirmada — Kaori", `<p>Olá, ${lead.nome}!</p><p>Seu pedido ${order.id} foi confirmado.</p><p>Produto: ${order.product_name}</p><p>Valor: R$ ${Number(order.amount).toFixed(2).replace(".", ",")}</p><p>Pagamento: PAGO</p>`);
        await supabaseAdmin.from("orders").update({ confirmation_sent_at: new Date().toISOString() }).eq("id", order.id).is("confirmation_sent_at", null);
      }
    }
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Mercado Pago webhook error:", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ erro: "Falha ao processar notificação." }, { status: 500 });
  }
}
