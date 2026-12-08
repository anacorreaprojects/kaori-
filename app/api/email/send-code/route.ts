
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { sendEmail } from "@/lib/email";
import { gerarCodigoOTP, gerarHashOTP } from "@/lib/otp";

export async function POST(request: Request) {
  let challengeId: string | null = null;

  try {
    const { leadId } = await request.json();

    if (typeof leadId !== "string" || !leadId) {
      return NextResponse.json(
        { erro: "Cadastro inválido." },
        { status: 400 }
      );
    }

    const { data: lead, error } = await supabaseAdmin
      .from("leads")
      .select("id, nome, email")
      .eq("id", leadId)
      .single();

    if (error || !lead) {
      return NextResponse.json(
        { erro: "Cadastro não encontrado." },
        { status: 404 }
      );
    }

    const email = lead.email.trim().toLowerCase();

    // Invalida códigos anteriores
    const { error: updateError } = await supabaseAdmin
      .from("lead_email_otp_challenges")
      .update({ used_at: new Date().toISOString() })
      .eq("lead_id", leadId)
      .is("used_at", null);

    if (updateError) throw updateError;

    // Gera código e hash usando a implementação oficial
    const codigo = gerarCodigoOTP();
    const codeHash = gerarHashOTP(email, codigo);

    // Validade de 10 minutos
    const expiresAt = new Date(
      Date.now() + 10 * 60 * 1000
    ).toISOString();

    const { data: challenge, error: insertError } =
      await supabaseAdmin
        .from("lead_email_otp_challenges")
        .insert({
          lead_id: leadId,
          code_hash: codeHash,
          expires_at: expiresAt,
          attempts: 0,
        })
        .select("id")
        .single();

    if (insertError || !challenge) {
      throw insertError || new Error("Falha ao criar OTP.");
    }

    challengeId = challenge.id;

    // Envia pelo Gmail SMTP
    await sendEmail(
      email,
      "Seu código de verificação - Kaori",
      `
        <div style="font-family: Arial, sans-serif;">
          <h2>Bem-vinda à Kaori!</h2>
          <p>Use o código abaixo para verificar seu e-mail:</p>
          <h1 style="letter-spacing: 8px;">${codigo}</h1>
          <p>Este código expira em 10 minutos.</p>
          <p>Se você não solicitou este código, ignore esta mensagem.</p>
        </div>
      `
    );

    return NextResponse.json({
      mensagem: "Código enviado com sucesso.",
    });

  } catch (error) {
    console.error("OTP send error:", error);

    // Invalida o código se o envio falhar
    if (challengeId) {
      await supabaseAdmin
        .from("lead_email_otp_challenges")
        .update({ used_at: new Date().toISOString() })
        .eq("id", challengeId);
    }

    return NextResponse.json(
      { erro: "Não foi possível enviar o código." },
      { status: 500 }
    );
  }
}

