import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Award, ChevronRight, MapPin, Users } from "lucide-react";
import { db } from "@/lib/db";
import { RatingStars } from "@/components/site/rating-stars";
import { formatCompact, SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Nos experts vérifiés B2B : vendeurs francophones notés 4,2 à 5,0 ★",
  description:
    "Découvrez tous les experts vérifiés de b2bpro.store : spécialistes data, veille concurrentielle, prospection B2B, IA & RAG, SEO/GEO et e-commerce en France, Québec et Afrique francophone.",
  alternates: { canonical: "/vendeurs" },
};

export default async function SellersDirectoryPage() {
  const sellers = await db.seller.findMany({
    orderBy: [{ totalSales: "desc" }, { rating: "desc" }],
    select: {
      slug: true,
      name: true,
      title: true,
      city: true,
      countryLabel: true,
      rating: true,
      reviewsCount: true,
      totalSales: true,
      level: true,
      isTop: true,
      avatarUrl: true,
      skills: true,
      _count: { select: { services: true } },
    },
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Experts vérifiés | b2bpro.store",
    description:
      "Annuaire des vendeurs vérifiés de services digitaux B2B francophones sur b2bpro.store.",
    url: `${SITE.url}/vendeurs`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: sellers.length,
      itemListElement: sellers.map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: s.name,
        url: `${SITE.url}/vendeurs/${s.slug}`,
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto w-full min-w-0 max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <nav aria-label="Fil d'ariane" className="flex items-center gap-1.5 text-[12px] sm:text-[13px] text-muted-foreground">
          <Link href="/" className="hover:text-primary hover:underline">Accueil</Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-medium text-foreground">Experts vérifiés</span>
        </nav>

        <header className="mt-4 max-w-2xl">
          <p className="inline-flex items-center gap-1.5 text-[12px] sm:text-[12.5px] font-semibold uppercase tracking-wider text-primary">
            <Users className="h-4 w-4" aria-hidden="true" />
            {sellers.length} experts vérifiés
          </p>
          <h1 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight break-words">
            Les experts francophones de b2bpro.store
          </h1>
          <p className="mt-3 text-[14px] sm:text-[14.5px] leading-6 sm:leading-7 text-muted-foreground break-words">
            Chaque vendeur est vérifié, évalué par ses clients et payé uniquement après validation
            de votre livrable. Explorez leurs profils, compétences et services actifs.
          </p>
        </header>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sellers.map((s) => {
            let skills: string[] = [];
            try {
              skills = (JSON.parse(s.skills) as string[]).slice(0, 3);
            } catch {
              skills = [];
            }
            return (
              <Link
                key={s.slug}
                href={`/vendeurs/${s.slug}`}
                className="card-hover group flex flex-col rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
              >
                <div className="flex items-start gap-4">
                  <Image
                    src={s.avatarUrl ?? `/avatars/${s.slug}.svg`}
                    alt={`Avatar de ${s.name}`}
                    width={56}
                    height={56}
                    className="h-14 w-14 shrink-0 rounded-2xl border border-border object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-[16px] font-bold tracking-tight group-hover:text-primary truncate">
                        {s.name}
                      </h2>
                      {s.isTop && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                          <Award className="h-3 w-3" aria-hidden="true" />
                          {s.level}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-[13px] leading-5 text-muted-foreground">
                      {s.title}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1 font-medium text-foreground">
                    <RatingStars rating={s.rating} size={3} />
                    {s.rating.toString().replace(".", ",")} ({s.reviewsCount})
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    {s.city}, {s.countryLabel}
                  </span>
                </div>

                {skills.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {skills.map((sk) => (
                      <span
                        key={sk}
                        className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-auto flex items-center justify-between border-t border-border/70 pt-3.5 text-[12px]">
                  <span className="text-muted-foreground">
                    {formatCompact(s.totalSales)} livraisons
                  </span>
                  <span className="font-semibold text-primary">
                    {s._count.services} service{s._count.services > 1 ? "s" : ""} →
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
