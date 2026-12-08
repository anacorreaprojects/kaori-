
import { NextResponse } from "next/server";
import {
  createHash,
  timingSafeEqual,
} from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { gerarHashOTP } from "@/lib/otp";

export async function POST(request: Request) {
  try {
    const { leadId, code } = await request.json();

    if (
      typeof leadId !== "string" ||
      typeof code !== "string" ||
      !/^\d{6}$/.test(code)
    ) {
      return NextResponse.json(
        { erro: "Informe o código de seis dígitos." },
        { status: 400 }
      );
    }

    // Localiza o código pendente
    const { data: challenge, error } = await supabaseAdmin
      .from("lead_email_otp_challenges")
      .select("id, code_hash, expires_at, attempts, used_at")
      .eq("lead_id", leadId)
      .is("used_at", null)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw error;

    if (!challenge) {
      return NextResponse.json(
        { erro: "Solicite um novo código." },
        { status: 400 }
      );
    }

    // Verifica validade e limite de tentativas
    if (
      new Date(challenge.expires_at).getTime() < Date.now() ||
      challenge.attempts >= 5
    ) {
      await supabaseAdmin
        .from("lead_email_otp_challenges")
        .update({ used_at: new Date().toISOString() })
        .eq("id", challenge.id);

      return NextResponse.json(
        { erro: "Código expirado ou bloqueado. Solicite outro." },
        { status: 400 }
      );
    }

    // Recupera o e-mail do cadastro
    const { data: lead, error: leadError } = await supabaseAdmin
      .from("leads")
      .select("email")
      .eq("id", leadId)
      .single();

    if (leadError || !lead) {
      throw leadError || new Error("Cadastro não encontrado.");
    }

    // Utiliza exatamente o mesmo hash da geração do OTP
    const hash = gerarHashOTP(
      lead.email.trim().toLowerCase(),
      code
    );

    const hashBuffer = Buffer.from(hash, "hex");
    const storedHashBuffer = Buffer.from(
      challenge.code_hash,
      "hex"
    );

    const valid =
      hashBuffer.length === storedHashBuffer.length &&
      timingSafeEqual(hashBuffer, storedHashBuffer);

    if (!valid) {
      const attempts = challenge.attempts + 1;

      await supabaseAdmin
        .from("lead_email_otp_challenges")
        .update({
          attempts,
          ...(attempts >= 5
            ? { used_at: new Date().toISOString() }
            : {}),
        })
        .eq("id", challenge.id);

      return NextResponse.json(
        {
          erro: `Código incorreto. Tentativas restantes: ${Math.max(
            0,
            5 - attempts
          )}.`,
        },
        { status: 400 }
      );
    }

    // Marca o código como utilizado
    const { error: updateError } = await supabaseAdmin
      .from("lead_email_otp_challenges")
      .update({ used_at: new Date().toISOString() })
      .eq("id", challenge.id)
      .is("used_at", null);

    if (updateError) throw updateError;

    // Confirma o e-mail do cliente
    const { error: updateLeadError } = await supabaseAdmin
      .from("leads")
      .update({ email_verificado: true })
      .eq("id", leadId);

    if (updateLeadError) throw updateLeadError;

    return NextResponse.json({
      mensagem: "E-mail verificado com sucesso.",
    });

  } catch (error) {
    console.error("OTP verify error:", error);

    return NextResponse.json(
      { erro: "Não foi possível verificar o código." },
      { status: 500 }
    );
  }
}
