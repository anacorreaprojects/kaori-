import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { getProduct } from "@/lib/products";

type RequestedItem = { productId: unknown; quantity: unknown };

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const leadId = body?.leadId;
    const requestedItems = body?.items as RequestedItem[] | undefined;
    if (typeof leadId !== "string") return NextResponse.json({ erro: "Cliente inválido." }, { status: 400 });
    if (!Array.isArray(requestedItems) || requestedItems.length < 1 || requestedItems.length > 3) {
      return NextResponse.json({ erro: "Carrinho inválido." }, { status: 400 });
    }

    const items: { productId: string; name: string; quantity: number; unitPrice: number }[] = [];
    for (const requested of requestedItems) {
      const product = getProduct(requested?.productId);
      const quantity = requested?.quantity;
      if (!product || !Number.isInteger(quantity) || Number(quantity) < 1 || Number(quantity) > 10) {
        return NextResponse.json({ erro: "Produto ou quantidade inválida no carrinho." }, { status: 400 });
      }
      items.push({ productId: product.id, name: product.name, quantity: Number(quantity), unitPrice: product.price });
    }

    const total = Number(items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0).toFixed(2));
    const productSummary = items.map((item) => `${item.quantity}x ${item.name}`).join(", ");
    const { data: lead } = await supabaseAdmin.from("leads").select("id,nome,email,email_verificado").eq("id", leadId).single();
    if (!lead || lead.email_verificado !== true) return NextResponse.json({ erro: "Verifique seu e-mail antes de comprar." }, { status: 403 });

    const { data: order, error } = await supabaseAdmin.from("orders").insert({
      lead_id: leadId,
      product_id: "cart",
      product_name: productSummary,
      amount: total,
      items,
      status: "PENDENTE",
    }).select("id").single();
    if (error || !order) throw error ?? new Error("Pedido não criado.");

    const token = process.env.MERCADO_PAGO_ACCESS_TOKEN;
    if (!token) throw new Error("MERCADO_PAGO_ACCESS_TOKEN não configurado.");
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL;
    if (!baseUrl) throw new Error("NEXT_PUBLIC_SITE_URL não configurada.");

    const response = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((item) => ({ id: item.productId, title: item.name, quantity: item.quantity, currency_id: "BRL", unit_price: item.unitPrice })),
        payer: { name: lead.nome, email: lead.email },
        external_reference: order.id,
        notification_url: `${baseUrl}/api/webhooks/mercadopago`,
        back_urls: {
          success: `${baseUrl}/checkout?status=success&order=${order.id}`,
          pending: `${baseUrl}/checkout?status=pending&order=${order.id}`,
          failure: `${baseUrl}/checkout?status=failure&order=${order.id}`,
        },
        auto_return: "approved",
      }),
    });
    const preference = await response.json();
    if (!response.ok) {
      console.error("Mercado Pago preference error:", response.status);
      throw new Error("Falha ao criar checkout.");
    }
    await supabaseAdmin.from("orders").update({ mp_preference_id: preference.id }).eq("id", order.id);
    return NextResponse.json({ orderId: order.id, checkoutUrl: preference.init_point, sandboxCheckoutUrl: preference.sandbox_init_point });
  } catch (error) {
    console.error("Payment creation error:", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ erro: "Não foi possível iniciar o pagamento. Verifique as configurações." }, { status: 500 });
  }
}
