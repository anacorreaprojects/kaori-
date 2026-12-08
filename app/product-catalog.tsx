"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

type ProductId = "aurora" | "silvestre" | "inesperado";
type Product = { id: ProductId; name: string; description: string; price: number; image: string };
type CartItem = { productId: ProductId; quantity: number };

const products: Product[] = [
  { id: "aurora", name: "Buquê Aurora", description: "Flores marcantes para surpreender de verdade.", price: 89.9, image: "/buque1.jpg" },
  { id: "silvestre", name: "Buquê Silvestre", description: "Uma combinação natural e cheia de personalidade.", price: 119.9, image: "/buque2.jpg" },
  { id: "inesperado", name: "Buquê Inesperado", description: "Um presente original para momentos especiais.", price: 149.9, image: "/buque3.jpg" },
];
const CART_KEY = "kaori-cart";
const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export default function ProductCatalog() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CartItem[];
        if (Array.isArray(parsed)) {
          setCart(parsed.filter((item) => products.some((product) => product.id === item.productId) && Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= 10));
        }
      }
    } catch {
      localStorage.removeItem(CART_KEY);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, ready]);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = useMemo(() => cart.reduce((sum, item) => {
    const product = products.find((entry) => entry.id === item.productId);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0), [cart]);

  function add(productId: ProductId) {
    setCart((current) => {
      const existing = current.find((item) => item.productId === productId);
      if (existing) return current.map((item) => item.productId === productId ? { ...item, quantity: Math.min(10, item.quantity + 1) } : item);
      return [...current, { productId, quantity: 1 }];
    });
  }
  function change(productId: ProductId, delta: number) {
    setCart((current) => current.map((item) => item.productId === productId ? { ...item, quantity: item.quantity + delta } : item).filter((item) => item.quantity > 0));
  }
  function remove(productId: ProductId) { setCart((current) => current.filter((item) => item.productId !== productId)); }

  return <>
    <div className="grid gap-7 md:grid-cols-3">
      {products.map((product) => (
        <article key={product.id} className="group overflow-hidden rounded-[1.7rem] border border-[#BFE9FF]/80 bg-[#C5C5C5] shadow-[0_12px_35px_rgba(17,17,17,0.08)] transition duration-300 hover:-translate-y-2 hover:shadow-[0_20px_45px_rgba(17,17,17,0.14)]">
          <div className="relative overflow-hidden"><Image src={product.image} alt={product.name} width={700} height={800} className="h-[340px] w-full object-cover transition duration-700 group-hover:scale-105" /></div>
          <div className="p-7">
            <h3 className="font-serif text-2xl font-semibold text-[#111111]">{product.name}</h3>
            <p className="mt-3 min-h-12 leading-7 text-[#333333]">{product.description}</p>
            <div className="mt-6 flex items-center justify-between gap-3"><p className="text-lg font-semibold text-[#000080]">{money(product.price)}</p><button type="button" onClick={() => add(product.id)} className="rounded-full bg-[#000080] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#111111]">Adicionar</button></div>
          </div>
        </article>
      ))}
    </div>

    <section id="carrinho" className="mx-auto mt-12 max-w-3xl rounded-3xl border border-[#BFE9FF] bg-[#D0D0D0] p-6 shadow-[0_12px_35px_rgba(17,17,17,0.08)] md:p-8" aria-live="polite">
      <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-serif text-2xl font-semibold text-[#111111]">Seu carrinho</h3><span className="rounded-full bg-[#BFE9FF] px-4 py-2 text-sm font-semibold text-[#000080]">{totalItems} {totalItems === 1 ? "item" : "itens"}</span></div>
      {!cart.length ? <p className="mt-5 text-[#333333]">Seu carrinho está vazio. Escolha um buquê para começar.</p> : <>
        <ul className="mt-5 divide-y divide-[#9BBDCC]">
          {cart.map((item) => {
            const product = products.find((entry) => entry.id === item.productId)!;
            return <li key={item.productId} className="flex flex-wrap items-center justify-between gap-4 py-4">
              <div><p className="font-semibold text-[#111111]">{product.name}</p><p className="mt-1 text-sm text-[#333333]">{money(product.price)} cada · {money(product.price * item.quantity)}</p></div>
              <div className="flex items-center gap-2">
                <button type="button" aria-label={`Diminuir quantidade de ${product.name}`} onClick={() => change(item.productId, -1)} className="h-9 w-9 rounded-full border border-[#000080] text-lg text-[#000080]">−</button>
                <span className="min-w-7 text-center font-semibold">{item.quantity}</span>
                <button type="button" aria-label={`Aumentar quantidade de ${product.name}`} disabled={item.quantity >= 10} onClick={() => change(item.productId, 1)} className="h-9 w-9 rounded-full border border-[#000080] text-lg text-[#000080] disabled:opacity-40">+</button>
                <button type="button" onClick={() => remove(item.productId)} className="ml-2 text-sm text-[#000080] underline">Remover</button>
              </div>
            </li>;
          })}
        </ul>
        <div className="mt-5 flex items-center justify-between border-t border-[#9BBDCC] pt-5 text-lg font-semibold"><span>Total</span><span className="text-[#000080]">{money(total)}</span></div>
        <a href="#cadastro" className="mt-6 block rounded-full bg-[#000080] px-6 py-4 text-center font-semibold text-white transition hover:bg-[#111111]">Continuar para identificação e pagamento</a>
      </>}
    </section>
  </>;
}
