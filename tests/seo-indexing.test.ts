import { describe, expect, it } from "bun:test";
import { readFileSync } from "fs";
import path from "path";
import robots from "../src/app/robots";
import sitemap from "../src/app/sitemap";
import { generateMetadata as servicesGenerateMetadata } from "../src/app/(public)/services/page";
import { db } from "../src/lib/db";
import {
  POLE_LABELS,
  getBlogCategoriesForPole,
  getPolesForBlogCategory,
} from "../src/lib/site";
import { getRelatedServices } from "../src/lib/queries";

describe("SEO Crawl Budget, Canonicals & Internal Linking", () => {
  it("robots.txt bloque les URLs de recherche/tri internes (/services?*q= et ?*sort=)", () => {
    const cfg = robots();
    const rules = Array.isArray(cfg.rules) ? cfg.rules : [cfg.rules];
    const wildcard = rules.find((r) => r.userAgent === "*");
    expect(wildcard).toBeDefined();
    expect(wildcard?.disallow).toContain("/services?*q=");
    expect(wildcard?.disallow).toContain("/services?*sort=");
    expect(wildcard?.disallow).toContain("/api/");
    expect(wildcard?.disallow).toContain("/admin/");
  });

  it("services/page.tsx met noindex sur ?q=, ?sort=, ?pole= et self-canonical sur ?page=2", async () => {
    const qMeta = await servicesGenerateMetadata({
      searchParams: Promise.resolve({ q: "chatbot entreprise" }),
    });
    expect(qMeta.robots).toEqual({ index: false, follow: true });
    expect(qMeta.alternates?.canonical).toBe("/services");

    const sortMeta = await servicesGenerateMetadata({
      searchParams: Promise.resolve({ sort: "rating" }),
    });
    expect(sortMeta.robots).toEqual({ index: false, follow: true });

    const poleMeta = await servicesGenerateMetadata({
      searchParams: Promise.resolve({ pole: "saas-tech" }),
    });
    expect(poleMeta.robots).toEqual({ index: false, follow: true });
    expect(poleMeta.alternates?.canonical).toBe("/categories/saas-tech");

    const page2Meta = await servicesGenerateMetadata({
      searchParams: Promise.resolve({ page: "2" }),
    });
    expect(page2Meta.robots).toEqual({ index: true, follow: true });
    expect(page2Meta.alternates?.canonical).toBe("/services?page=2");

    const baseMeta = await servicesGenerateMetadata({
      searchParams: Promise.resolve({}),
    });
    expect(baseMeta.robots).toEqual({ index: true, follow: true });
    expect(baseMeta.alternates?.canonical).toBe("/services");
  });

  it("mappe 100 % des catégories d'articles de blog en base vers des pôles valides", async () => {
    const distinctCats = await db.blogPost.groupBy({ by: ["category"] });
    const validPoles = new Set(Object.keys(POLE_LABELS));
    for (const row of distinctCats) {
      const poles = getPolesForBlogCategory(row.category);
      expect(poles.length).toBeGreaterThan(0);
      for (const p of poles) {
        expect(validPoles.has(p)).toBe(true);
      }
    }
    for (const poleSlug of validPoles) {
      expect(getBlogCategoriesForPole(poleSlug).length).toBeGreaterThan(0);
    }
  });

  it("getRelatedServices forme un maillage circulaire garantissant des liens entrants pour chaque service d'un pôle", async () => {
    const poleServices = await db.service.findMany({
      where: { poleSlug: "saas-tech" },
      select: { id: true, slug: true },
    });
    const incoming = new Set<string>();
    for (const svc of poleServices) {
      const rel = await getRelatedServices("saas-tech", svc.id, 4);
      expect(rel.some((r) => r.id === svc.id)).toBe(false);
      for (const r of rel) {
        if (r.poleSlug === "saas-tech") incoming.add(r.slug);
      }
    }
    expect(incoming.size).toBe(poleServices.length);
  });

  it("sitemap.xml inclut /vendeurs et toutes les pages canoniques", async () => {
    const entries = await sitemap();
    const urls = new Set(entries.map((e) => new URL(e.url).pathname));
    expect(urls.has("/vendeurs")).toBe(true);
    expect(urls.has("/categories/saas-tech")).toBe(true);
    expect(urls.has("/categories/formation-sante")).toBe(true);
    expect(urls.has("/categories/logistique-franchises")).toBe(true);
  });

  it("le footer relie les 14 pôles et /vendeurs, et les liens ?q= portent rel=nofollow", () => {
    const footer = readFileSync(
      path.join(process.cwd(), "src/components/site/site-footer.tsx"),
      "utf8",
    );
    expect(footer).not.toContain(".slice(0, 7)");
    expect(footer).toContain('href="/vendeurs"');

    const hero = readFileSync(
      path.join(process.cwd(), "src/components/home/hero-section.tsx"),
      "utf8",
    );
    expect(hero).toContain('rel="nofollow"');

    const servicePage = readFileSync(
      path.join(process.cwd(), "src/app/(public)/services/[slug]/page.tsx"),
      "utf8",
    );
    expect(servicePage).toContain('rel="nofollow"');
  });
});
