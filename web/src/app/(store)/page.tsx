import type { CSSProperties } from "react";
import { connection } from 'next/server';
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { apiRequest } from "@/lib/api-client";
import type { Category, Product } from "@/types/api";
import { Container } from "@/components/ui/container";
import { buttonStyles } from "@/components/ui/button";
import { ProductGrid } from "@/features/products/components/product-grid";

// Server Component: data is fetched on the server and cached for 60s (ISR-style),
// so the home page is fast and fully crawlable without client-side JS
async function getHomeData() {
  const [products, categories] = await Promise.all([
    apiRequest<Product[]>("/products", {
      query: { sort: "newest", limit: 6 },
      revalidate: 60,
    }),
    apiRequest<Category[]>("/categories", { revalidate: 300 }),
  ]);
  return { newArrivals: products.data, categories: categories.data };
}

function SectionHeader({
  title,
  href,
  linkLabel,
}: {
  title: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <h2 className="font-display text-3xl tracking-tight text-stone-900 sm:text-4xl">
        {title}
      </h2>
      <Link
        href={href}
        className="group inline-flex shrink-0 items-center gap-1 text-sm font-medium text-brand-700 hover:text-brand-800"
      >
        {linkLabel}
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}

const PERKS = [
  { icon: Truck, title: "Free delivery", text: "On every order" },
  {
    icon: RotateCcw,
    title: "7-day returns",
    text: "Changed your mind? No problem",
  },
  {
    icon: ShieldCheck,
    title: "Secure checkout",
    text: "Your details stay private",
  },
];

// Stagger helper for the hero entrance (see .motion-rise in globals.css)
const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

const CATEGORY_IMAGES: Record<string, string> = {
  audio:
    "https://images.unsplash.com/photo-1590409494400-5b9406304123?auto=format&fit=crop&w=600&h=800&q=80",
  bags:
    "https://images.unsplash.com/photo-1597633125184-9fd7e54f0ff7?auto=format&fit=crop&w=600&h=800&q=80",
  "home-and-living":
    "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=600&h=800&q=80",
  wearables:
    "https://images.unsplash.com/photo-1551480634-4263800a3868?auto=format&fit=crop&w=600&h=800&q=80",
  accessories:
    "https://images.unsplash.com/photo-1596207891316-23851be3cc20?auto=format&fit=crop&w=600&h=800&q=80",
};

export default async function HomePage() {
  await connection(); // render per request, not at build time → builds don't depend on the API being up
  const { newArrivals, categories } = await getHomeData();

  return (
    <>
      {/* Hero */}
      <section className="border-b border-stone-200/70">
        <Container className="grid items-start gap-10 py-12 md:grid-cols-2 md:py-16 lg:gap-16">
          <div className="md:pt-8 lg:pt-12">
            <p className="motion-rise text-xs font-semibold uppercase tracking-[0.2em] text-brand-700">
              New season essentials
            </p>
            <h1
              className="motion-rise mt-4 font-display text-5xl leading-[1.05] tracking-tight text-stone-900 lg:text-7xl"
              style={delay(90)}
            >
              Everyday goods, thoughtfully made.
            </h1>
            <p className="motion-rise mt-6 max-w-md text-base text-stone-600 sm:text-lg" style={delay(180)}>
              Audio, wearables, bags and home pieces designed to be used daily
              and kept for years.
            </p>
            <div className="motion-rise mt-8 flex flex-wrap gap-3" style={delay(270)}>
              <Link href="/products" className={buttonStyles({ size: "lg" })}>
                Shop all products
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/products?category=audio"
                className={buttonStyles({ variant: "secondary", size: "lg" })}
              >
                Explore audio
              </Link>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-stone-200 md:aspect-[4/5]">
            <Image
              preload
              src="https://images.unsplash.com/photo-1586880244406-556ebe35f282?auto=format&fit=crop&w=1000&q=80"
              alt=""
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="motion-settle object-cover"
            />
          </div>
        </Container>
      </section>

      {/* Categories */}
      <section>
        <Container className="py-16 sm:py-20">
          <SectionHeader
            title="Shop by category"
            href="/products"
            linkLabel="View all"
          />
          <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((c) => (
              <li key={c.id} className="motion-reveal">
                <Link
                  href={`/products?category=${c.slug}`}
                  className="group relative block aspect-[3/4] overflow-hidden rounded-2xl bg-stone-200 transition-shadow duration-300 hover:shadow-lg hover:shadow-stone-900/10"
                >
                  <Image
                    src={
                      CATEGORY_IMAGES[c.slug] ??
                      `https://picsum.photos/seed/category-${c.slug}/600/800`
                    }
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-stone-950/75 via-stone-950/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                    <p className="font-display text-xl">{c.name}</p>
                    <p className="text-xs text-white/80">
                      {c._count?.products ?? 0} products
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* New arrivals */}
      <section>
        <Container className="pb-16 sm:pb-20">
          <SectionHeader
            title="New arrivals"
            href="/products?sort=newest"
            linkLabel="Shop new"
          />
          <div className="mt-8">
            <ProductGrid products={newArrivals} className="xl:grid-cols-3" />
          </div>
        </Container>
      </section>

      {/* Perks */}
      <section className="border-t border-stone-200/70 bg-white">
        <Container className="grid gap-8 py-12 sm:grid-cols-3">
          {PERKS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="motion-reveal flex items-center justify-center gap-4">
              <div className="shrink-0 rounded-full bg-brand-50 p-3 text-brand-700">
                <Icon className="size-5" />
              </div>
              <div>
                <p className="font-medium text-stone-900">{title}</p>
                <p className="text-sm text-stone-500">{text}</p>
              </div>
            </div>
          ))}
        </Container>
      </section>
    </>
  );
}
