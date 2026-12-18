import { STANDARD_DELNINGSBILD } from "@/lib/content/delningsbild";
import { createFileRoute, Link, notFound, useHydrated } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CtaSection } from "@/components/site/Sections";
import { TextMedLankar } from "@/components/site/TextMedLankar";
import { tjansterQuery } from "@/lib/content/tjanster";

export const Route = createFileRoute("/tjanster/$slug")({
  // ?forhandsvisning=1: osparade utkast finns bara i webbläsaren – inget 404 från servern.
  validateSearch: (search: Record<string, unknown>): { forhandsvisning?: 1 } =>
    search["forhandsvisning"] === 1 || search["forhandsvisning"] === "1" ? { forhandsvisning: 1 } : {},
  loaderDeps: ({ search }) => ({ forhandsvisning: search.forhandsvisning }),
  loader: async ({ params, context, deps }) => {
    const lista = await context.queryClient.ensureQueryData(tjansterQuery());
    const tjanst = lista.find((t) => t.slug === params.slug) ?? null;
    if (!tjanst && !deps.forhandsvisning) throw notFound();
    return { tjanst };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData?.tjanst) {
      return {
        meta: [{ title: "Tjänsten hittades inte | Ekorrit AB" }, { name: "robots", content: "noindex" }],
      };
    }
    const { tjanst } = loaderData;
    return {
      meta: [
        { title: tjanst.meta_title },
        { name: "description", content: tjanst.meta_description },
        { property: "og:title", content: tjanst.meta_title },
        { property: "og:description", content: tjanst.meta_description },
        { property: "og:type", content: "website" },
        { property: "og:url", content: `https://ekorrit.se/tjanster/${params.slug}` },
        { name: "twitter:card", content: "summary_large_image" },
        ...STANDARD_DELNINGSBILD,
      ],
      links: [{ rel: "canonical", href: `https://ekorrit.se/tjanster/${params.slug}` }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Service",
            name: tjanst.title,
            description: tjanst.meta_description,
            areaServed: "Sverige",
            provider: { "@type": "AccountingService", name: "Ekorrit AB" },
          }),
        },
      ],
    };
  },
  notFoundComponent: () => <TjanstSaknas />,
  component: TjanstPage,
});

function TjanstSaknas() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center">
      <h1 className="text-3xl">Tjänsten hittades inte</h1>
      <Button asChild className="mt-6 rounded-full">
        <Link to="/tjanster">Till alla tjänster</Link>
      </Button>
    </div>
  );
}

function TjanstPage() {
  const { tjanst: laddad } = Route.useLoaderData();
  const { slug } = Route.useParams();
  const { data: lista } = useSuspenseQuery(tjansterQuery());
  const hydrerad = useHydrated();
  // Efter inläsning i webbläsaren innehåller listan eventuella förhandsgranskningsutkast – den vinner.
  const tjanst = (hydrerad ? lista.find((t) => t.slug === slug) : undefined) ?? laddad;

  if (!tjanst) {
    return hydrerad ? (
      <TjanstSaknas />
    ) : (
      <p className="mx-auto max-w-3xl px-4 py-24 text-center text-muted-foreground">
        Förhandsgranskningen laddas…
      </p>
    );
  }

  return (
    <>
      <section className="border-b border-border/60 bg-secondary/50 py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-4">
          <Link
            to="/tjanster"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden /> Alla tjänster
          </Link>
          <h1 className="mt-6 max-w-3xl text-4xl leading-tight text-balance md:text-5xl">{tjanst.heading}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            <TextMedLankar text={tjanst.intro} />
          </p>
        </div>
      </section>

      <section className="section-y">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-10">
            {tjanst.sections.map((s) => (
              <article key={s.heading}>
                <h2 className="text-2xl">{s.heading}</h2>
                <p className="mt-3 leading-relaxed text-muted-foreground">
                  <TextMedLankar text={s.body} />
                </p>
              </article>
            ))}
          </div>

          <aside className="h-fit rounded-2xl border border-border/70 bg-card p-7 shadow-sm">
            <h2 className="text-lg">Det här ingår</h2>
            <ul className="mt-4 space-y-2.5">
              {tjanst.bullets.map((b) => (
                <li key={b} className="flex gap-2.5 text-sm">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <span>
                    <TextMedLankar text={b} />
                  </span>
                </li>
              ))}
            </ul>
            <Button asChild className="mt-7 w-full rounded-full">
              <Link to="/kontakt">Kontakta oss</Link>
            </Button>
          </aside>
        </div>

        <AndraTjanster aktivSlug={tjanst.slug} />
      </section>

      <CtaSection />
    </>
  );
}

function AndraTjanster({ aktivSlug }: { aktivSlug: string }) {
  const { data: lista } = useSuspenseQuery(tjansterQuery());
  return (
    <div className="mx-auto mt-16 max-w-6xl px-4">
      <h2 className="text-xl">Andra tjänster</h2>
      <div className="mt-4 flex flex-wrap gap-2.5">
        {lista
          .filter((t) => t.slug !== aktivSlug)
          .map((t) => (
            <Link
              key={t.slug}
              to="/tjanster/$slug"
              params={{ slug: t.slug }}
              className="rounded-full border border-border bg-card px-4 py-2 text-sm transition-colors hover:bg-secondary"
            >
              {t.title}
            </Link>
          ))}
      </div>
    </div>
  );
}
