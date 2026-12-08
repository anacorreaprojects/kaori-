import LeadForm from "./lead-form";
import Image from "next/image";
import ProductCatalog from "./product-catalog";

//"min-h-screen bg-[#B7B7B7] text-[#111111]"

export default function Home() {
  const whatsapp = "https://wa.me/5592982746580";

  return (
    <main className="min-h-screen bg-[#B7B7B7] text-[#111111]"
    >
      <header className="relative z-20 flex items-center justify-between border-b border-[#BFE9FF]/60 bg-[#B7B7B7] px-6 py-5 md:px-16">
        <a href="#" aria-label="Kaori, início" className="font-serif text-3xl font-semibold tracking-[0.2em]">
          <span className="text-[#111111]">K</span><span className="text-[#BFE9FF]">A</span><span className="text-[#BFE9FF]">O</span><span className="text-[#111111]">R</span><span className="text-[#BFE9FF]">I</span>
        </a>
        <a href="#produtos" className="rounded-full bg-[#000080] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#111111]">
          Comprar agora
        </a>
      </header>

      <section className="relative flex min-h-[620px] w-full items-center justify-center overflow-hidden text-center md:min-h-[760px]">
        <Image src="/banner.jpg" alt="Buquê exclusivo da Kaori" fill priority sizes="100vw" className="object-cover object-center" />
        <div className="absolute inset-0 bg-[#111111]/55" />
        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-6 py-24 text-white">
          <p className="mb-6 text-xs font-semibold uppercase tracking-[0.35em] text-[#BFE9FF] md:text-sm">
            Presentes com personalidade
          </p>
          <h1 className="font-serif text-4xl font-semibold leading-tight text-white md:text-7xl">
            TESTE KAORI 2026 <span className="italic text-[#BFE9FF]">simples.</span>
          </h1>
          <p className="mt-7 max-w-2xl text-base leading-8 text-white/90 md:text-xl">
            Buquês criativos para transformar sentimentos em presentes inesquecíveis.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <a href="#produtos" className="rounded-full bg-[#000080] px-8 py-4 font-medium text-white transition hover:bg-[#BFE9FF] hover:text-[#111111]">
              Encontrar meu buquê
            </a>
            <a href={whatsapp} target="_blank" rel="noreferrer" className="rounded-full border border-white/80 px-8 py-4 font-medium text-white transition hover:bg-white hover:text-[#111111]">
              Falar no WhatsApp
            </a>
          </div>
          <p className="mt-9 text-xs uppercase tracking-[0.18em] text-white/80">Feitos com carinho · Presentes fora do óbvio</p>
        </div>
      </section>

      <section className="border-y border-[#BFE9FF]/70 bg-[#ADADAD] px-6 py-16 text-center md:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#000080]">A essência da Kaori</p>
        <h2 className="mt-4 font-serif text-3xl font-semibold text-[#111111] md:text-5xl">Não é só um buquê. É uma memória.</h2>
        <p className="mx-auto mt-5 max-w-2xl leading-8 text-[#222222]">
          Acreditamos que as flores são uma forma delicada de expressar o que palavras nem sempre conseguem dizer.
        </p>
      </section>

      <section id="produtos" className="px-6 py-16 md:px-16 md:py-24">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#000080]">Nossa coleção</p>
          <div className="mb-10 mt-3 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <h2 className="font-serif text-3xl font-semibold text-[#111111] md:text-5xl">Escolha sua surpresa</h2>
            <p className="max-w-md text-sm leading-6 text-[#333333]">Cada composição foi pensada para tornar especial até mesmo um dia comum.</p>
          </div>
          <ProductCatalog />
        </div>
      </section>

      <LeadForm />
      <footer className="border-t border-[#BFE9FF]/70 bg-[#AFAFAF] px-6 py-8 text-center text-sm text-[#222222]">
        <p className="font-serif text-xl font-semibold tracking-[0.2em] text-[#000080]">KAORI</p>
        <p className="mt-2">© 2026 Kaori — Presentes fora do comum.</p>
      </footer>
    </main>
  );
}
