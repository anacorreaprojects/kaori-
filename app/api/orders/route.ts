import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
export async function GET(request: Request) {
  const key = process.env.ADMIN_API_KEY;
  if (!key || request.headers.get("x-admin-key") !== key) return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  const { data, error } = await supabaseAdmin.from("orders").select("id,lead_id,product_name,amount,status,created_at").order("created_at", { ascending: false }).limit(100);
  if (error) return NextResponse.json({ erro: "Não foi possível consultar pedidos." }, { status: 500 });
  return NextResponse.json({ pedidos: data });
}
