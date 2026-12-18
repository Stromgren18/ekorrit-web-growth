import { STANDARD_DELNINGSBILD } from "@/lib/content/delningsbild";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { TextMedLankar } from "@/components/site/TextMedLankar";
import { CtaSection, SectionHeading } from "@/components/site/Sections";
import { FAQ_KATEGORIER } from "@/content/faq";
import { faqQuery } from "@/lib/content/faq";
import { sidaQuery, useSida } from "@/lib/content/sidor";
import { SIDOR, type HeroSida } from "@/content/sidor";

const FAQ_FALLBACK = SIDOR["faq"] as unknown as HeroSida;

const TITLE = "Frågor & svar om bokföring och redovisning | Ekorrit AB";
const DESCRIPTION =
  "Vanliga frågor om personlig redovisning, distanssamarbete, bokföring, löner och bokslut hos Ekorrit AB.";

export const Route = createFileRoute("/faq")({
  // Hämtas före rendering så att sidan kommer hel, inte sidfoten först.
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(faqQuery()),
      context.queryClient.ensureQueryData(sidaQuery("faq")),
    ]);
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://ekorrit.se/faq" },
      { name: "twitter:card", content: "summary_large_image" },
        ...STANDARD_DELNINGSBILD,
    ],
    links: [{ rel: "canonical", href: "https://ekorrit.se/faq" }],
  }),
  component: FaqPage,
});

function FaqPage() {
  const { data: alla } = useSuspenseQuery(faqQuery());
  const sida = useSida<HeroSida>("faq", FAQ_FALLBACK);
  const [query, setQuery] = useState("");

  const traffar = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return alla;
    return alla.filter(
      (f) => f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q),
    );
  }, [alla, query]);

  return (
    <>
      <section className="border-b border-border/60 bg-secondary/50 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <SectionHeading
            as="h1"
            eyebrow={sida.hero.eyebrow}
            title={sida.hero.title}
            intro={sida.hero.intro}
          />
          <div className="relative mt-8 max-w-md">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Sök bland frågorna…"
              aria-label="Sök bland frågor och svar"
              className="h-12 rounded-full bg-background pl-11"
            />
          </div>
        </div>
      </section>

      <section className="section-y">
        <div className="mx-auto max-w-3xl px-4">
          {traffar.length === 0 ? (
            <p className="text-center text-muted-foreground">
              Inga frågor matchade ”{query}”. Prova ett annat sökord.
            </p>
          ) : (
            <div className="space-y-12">
              {FAQ_KATEGORIER.map((kategori) => {
                const items = traffar.filter((f) => f.category === kategori);
                if (items.length === 0) return null;
                return (
                  <div key={kategori}>
                    <h2 className="text-xl">{kategori}</h2>
                    <Accordion type="single" collapsible className="mt-4">
                      {items.map((item) => (
                        <AccordionItem key={item.id} value={item.id}>
                          <AccordionTrigger className="text-left">{item.question}</AccordionTrigger>
                          <AccordionContent className="leading-relaxed text-muted-foreground">
                            <TextMedLankar text={item.answer} />
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <CtaSection />
    </>
  );
}
