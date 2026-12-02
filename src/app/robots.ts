import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const disallowInternalAndSearch = [
    "/api/",
    "/admin/",
    "/account/",
    "/desinscription",
    "/services?*q=",
    "/services?*sort=",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: disallowInternalAndSearch,
      },
      // Crawlers des moteurs de réponse IA explicitement autorisés (stratégie GEO)
      { userAgent: "GPTBot", allow: "/", disallow: disallowInternalAndSearch },
      { userAgent: "OAI-SearchBot", allow: "/", disallow: disallowInternalAndSearch },
      { userAgent: "ChatGPT-User", allow: "/", disallow: disallowInternalAndSearch },
      { userAgent: "ClaudeBot", allow: "/", disallow: disallowInternalAndSearch },
      { userAgent: "Claude-Web", allow: "/", disallow: disallowInternalAndSearch },
      { userAgent: "anthropic-ai", allow: "/", disallow: disallowInternalAndSearch },
      { userAgent: "PerplexityBot", allow: "/", disallow: disallowInternalAndSearch },
      { userAgent: "Perplexity-User", allow: "/", disallow: disallowInternalAndSearch },
      { userAgent: "Google-Extended", allow: "/", disallow: disallowInternalAndSearch },
      { userAgent: "Applebot-Extended", allow: "/", disallow: disallowInternalAndSearch },
      { userAgent: "CCBot", allow: "/", disallow: disallowInternalAndSearch },
      { userAgent: "Bytespider", allow: "/", disallow: disallowInternalAndSearch },
      { userAgent: "cohere-ai", allow: "/", disallow: disallowInternalAndSearch },
      { userAgent: "Amazonbot", allow: "/", disallow: disallowInternalAndSearch },
      { userAgent: "DuckAssistBot", allow: "/", disallow: disallowInternalAndSearch },
      { userAgent: "YouBot", allow: "/", disallow: disallowInternalAndSearch },
      { userAgent: "MistralAI-User", allow: "/", disallow: disallowInternalAndSearch },
      { userAgent: "meta-externalagent", allow: "/", disallow: disallowInternalAndSearch },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
