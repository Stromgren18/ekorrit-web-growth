import type { ReactNode } from "react";

import type { SidAvsnitt, SidGalleribild } from "@/content/sidor";
import { TextMedLankar } from "@/components/site/TextMedLankar";
import { medFast } from "@/lib/content/fastAvsnitt";

const text = (varde: unknown) => (typeof varde === "string" ? varde.trim() : "");
const lista = <T,>(varde: unknown) => (Array.isArray(varde) ? (varde as T[]) : []);

/** Sidans eget fasta avsnitt som ska ligga i samma ordning som de valfria. */
type FastAvsnitt = { plats: unknown; rendera: (bildTillHoger: boolean) => ReactNode };

/** Avsnitt med text och bild sida vid sida – bilden varvar vänster/höger. */
export function ExtraAvsnitt({ avsnitt, fast }: { avsnitt: unknown; fast?: FastAvsnitt }) {
  const valfria = lista<SidAvsnitt>(avsnitt);
  const block: (SidAvsnitt | "fast")[] = fast ? medFast<SidAvsnitt | "fast">(valfria, "fast", fast.plats) : valfria;
  const synliga = block.filter(
    (a) => a === "fast" || (a && (text(a.title) || text(a.text) || text(a.bild))),
  );
  if (synliga.length === 0) return null;

  return (
    <section className={fast ? "section-y" : "section-y border-t border-border/60"}>
      <div className="mx-auto max-w-6xl space-y-16 px-4 md:space-y-20">
        {synliga.map((a, i) => {
          // Med ett fast avsnitt börjar varvningen med bilden till vänster, som sidan såg ut tidigare.
          const bildTillHoger = fast ? i % 2 === 1 : i % 2 === 0;
          if (a === "fast") return <div key="fast">{fast?.rendera(bildTillHoger)}</div>;
          const bild = text(a.bild);
          const stycken = text(a.text).split(/\n\s*\n|\n/).filter(Boolean);
          return (
            <div
              key={i}
              className={bild ? "grid items-center gap-10 lg:grid-cols-2 lg:gap-12" : "max-w-3xl"}
            >
              {bild ? (
                <img
                  src={bild}
                  alt={text(a.bildAlt)}
                  width={1200}
                  height={900}
                  loading="lazy"
                  className={`aspect-[4/3] w-full rounded-2xl object-cover shadow-lg ${bildTillHoger ? "lg:order-2" : ""}`}
                />
              ) : null}
              <div>
                {text(a.title) ? <h2 className="text-3xl">{text(a.title)}</h2> : null}
                {stycken.map((stycke, n) => (
                  <p key={n} className="mt-4 leading-relaxed text-muted-foreground">
                    <TextMedLankar text={stycke} />
                  </p>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Valfritt fotogalleri – rutnätet anpassas efter antalet bilder. */
export function Fotogalleri({ bilder }: { bilder: unknown }) {
  const synliga = lista<SidGalleribild>(bilder).filter((b) => b && text(b.url));
  if (synliga.length === 0) return null;

  const rutnat =
    synliga.length === 1
      ? "grid-cols-1"
      : synliga.length === 2 || synliga.length === 4
        ? "sm:grid-cols-2"
        : "sm:grid-cols-2 lg:grid-cols-3";

  return (
    <section className="section-y border-t border-border/60" aria-label="Bilder">
      <div className={`mx-auto grid max-w-6xl gap-6 px-4 ${rutnat}`}>
        {synliga.map((b, i) => (
          <figure key={i} className="min-w-0">
            <img
              src={text(b.url)}
              alt={text(b.alt) || text(b.bildtext)}
              width={1200}
              height={synliga.length === 1 ? 675 : 900}
              loading="lazy"
              className={`w-full rounded-2xl object-cover shadow-sm ${synliga.length === 1 ? "aspect-[16/9]" : "aspect-[4/3]"}`}
            />
            {text(b.bildtext) ? (
              <figcaption className="mt-3 text-sm text-muted-foreground">{text(b.bildtext)}</figcaption>
            ) : null}
          </figure>
        ))}
      </div>
    </section>
  );
}
