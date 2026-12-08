export const instant = false;
import Link from "next/link";

type Props = { searchParams: Promise<{ status?: string; order?: string }> };
export default async function CheckoutResult({ searchParams }: Props) {
  const params = await searchParams;
  const message = params.status === "success" ? "Recebemos seu retorno do Mercado Pago. A confirmação definitiva será feita pelo nosso servidor." : params.status === "pending" ? "Seu pagamento está pendente. Avisaremos por e-mail quando houver confirmação." : params.status === "failure" ? "O pagamento não foi aprovado. Você pode tentar novamente." : "Acompanhe aqui o retorno do seu pagamento.";
  return <main className="flex min-h-screen items-center justify-center bg-[#B7B7B7] px-6"><section className="max-w-xl rounded-3xl bg-white p-10 text-center shadow-sm"><p className="text-sm uppercase tracking-[.2em] text-[#000080]">Kaori</p><h1 className="mt-4 font-serif text-3xl">Obrigada pela sua visita!</h1><p className="mt-4 leading-7 text-[#333333]">{message}</p>{params.order && <p className="mt-4 break-all text-xs text-[#333333]">Pedido: {params.order}</p>}<p className="mt-4 text-sm text-[#333333]">A página de retorno não altera o status do pedido; isso depende da confirmação do webhook.</p><Link href="/" className="mt-8 inline-block rounded-full bg-[#000080] px-7 py-3 text-white">Voltar à Kaori</Link></section></main>;
}
