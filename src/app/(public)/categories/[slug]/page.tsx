import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowRight, CalendarDays, ChevronRight } from "lucide-react";
import { ServiceCard } from "@/components/site/service-card";
import { parseThumbUrls } from "@/lib/contracts";
import { PoleIcon } from "@/components/site/pole-icon";
import { getBlogPostsForPole, getSellersForPole, getServices } from "@/lib/queries";
import { POLE_LABELS, POLE_DESCRIPTIONS, POLE_ICONS, POLE_ACCENTS, POLE_DESCRIPTIONS as POLE_DESC, SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

interface Params {
  slug: string;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const label = POLE_LABELS[slug];
  if (!label) return {};
  return {
    title: `${label} : services experts dès 20 €`,
    description: `${POLE_DESC[slug]} Notes de 4,2 à 5,0 ★, livraison 2-3 jours, paiement sécurisé.`,
    alternates: { canonical: `/categories/${slug}` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  if (!POLE_LABELS[slug]) notFound();

  const [{ items, total }, poleSellers, polePosts] = await Promise.all([
    getServices({ pole: slug, sort: "popularity", perPage: 60 }),
    getSellersForPole(slug),
    getBlogPostsForPole(slug, 6),
  ]);
  const accent = POLE_ACCENTS[slug];

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${POLE_LABELS[slug]} | b2bpro.store`,
    description: POLE_DESCRIPTIONS[slug],
    url: `${SITE.url}/categories/${slug}`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: s.title,
        url: `${SITE.url}/services/${s.slug}`,
      })),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }} />

      {/* En-tête de catégorie */}
      <section
        className="relative overflow-hidden text-white"
        style={{ background: `linear-gradient(130deg, ${accent.hue[0]}, ${accent.hue[1]})` }}
      >
        <div className="hero-grid-bg absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <nav aria-label="Fil d'ariane" className="flex items-center gap-1.5 text-[13px] text-white/80">
            <Link href="/" className="hover:underline">Accueil</Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <Link href="/services" className="hover:underline">Services</Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-medium text-white">{POLE_LABELS[slug]}</span>
          </nav>
          <div className="mt-4 flex items-start gap-5">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
              <PoleIcon icon={POLE_ICONS[slug]} className="h-7 w-7" />
            </span>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{POLE_LABELS[slug]}</h1>
              <p className="mt-3 max-w-2xl text-[14.5px] leading-7 text-white/90">
                {POLE_DESCRIPTIONS[slug]}
              </p>
              <p className="mt-3 text-[13px] text-white/75">
                {total} services experts · notes de 4,2 à 5,0 ★ · livraison en 2 à 3 jours · dès 20 €
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Grille de services */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {items.length === 0 ? (
          <p className="text-center text-muted-foreground">Aucun service dans ce pôle pour le moment.</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((s, i) => (
              <ServiceCard
                key={s.slug}
                service={{
                  slug: s.slug,
                  title: s.title,
                  shortDesc: s.shortDesc,
                  poleSlug: s.poleSlug,
                  category: s.category,
                  basePrice: s.basePrice,
                  deliveryDays: s.deliveryDays,
                  rating: s.rating,
                  reviewsCount: s.reviewsCount,
                  salesCount: s.salesCount,
                  thumbUrls: parseThumbUrls(s.thumbUrls),
                  sellerName: s.seller.name,
                  sellerCountry: s.seller.countryLabel,
                  variant: i % 3,
                }}
              />
            ))}
          </div>
        )}

        {/* Maillage interne vers les vendeurs du pôle */}
        {poleSellers.length > 0 && (
          <section className="mt-14 border-t border-border pt-10" aria-labelledby="pole-sellers">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="pole-sellers" className="text-xl font-bold tracking-tight">
                Experts vérifiés en {POLE_LABELS[slug]}
              </h2>
              <Link href="/vendeurs" className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-primary hover:underline">
                Tous les experts <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {poleSellers.map((seller) => (
                <Link
                  key={seller.slug}
                  href={`/vendeurs/${seller.slug}`}
                  className="card-hover flex items-center gap-3.5 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/40"
                >
                  <Image
                    src={seller.avatarUrl ?? `/avatars/${seller.slug}.svg`}
                    alt={`Avatar de ${seller.name}`}
                    width={44}
                    height={44}
                    className="h-11 w-11 shrink-0 rounded-xl border border-border object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-bold">{seller.name}</p>
                    <p className="truncate text-[12px] text-muted-foreground">{seller.countryLabel}</p>
                    <p className="text-[11.5px] font-medium text-primary">
                      {seller.rating.toString().replace(".", ",")}/5 ({seller.reviewsCount} avis)
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Maillage interne vers les guides du blog du pôle */}
        {polePosts.length > 0 && (
          <section className="mt-12 border-t border-border pt-10" aria-labelledby="pole-guides">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="pole-guides" className="text-xl font-bold tracking-tight">
                Guides & articles associés
              </h2>
              <Link href="/blog" className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-primary hover:underline">
                Tout le blog <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
              {polePosts.map((p) => (
                <Link
                  key={p.slug}
                  href={`/blog/${p.slug}`}
                  className="card-hover flex flex-col rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
                >
                  <span className="text-[11.5px] font-semibold uppercase tracking-wider text-primary">
                    {p.category}
                  </span>
                  <h3 className="mt-2 line-clamp-2 text-[15px] font-bold leading-snug">{p.title}</h3>
                  <p className="mt-2 line-clamp-2 text-[13px] leading-5 text-muted-foreground">{p.excerpt}</p>
                  <div className="mt-auto flex items-center justify-between pt-4 text-[12px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                      {new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" }).format(p.publishedAt)}
                    </span>
                    <span className="font-semibold text-primary">{p.readMinutes} min →</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
