import { STANDARD_DELNINGSBILD } from "@/lib/content/delningsbild";
import { createFileRoute } from "@tanstack/react-router";

import { site } from "@/content/site";

const TITLE = "Integritetspolicy | Ekorrit AB";
const DESCRIPTION =
  "Så hanterar Ekorrit AB personuppgifter, kakor och besöksstatistik på webbplatsen – och vilka rättigheter du har.";

export const Route = createFileRoute("/integritetspolicy")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://ekorrit.se/integritetspolicy" },
      { name: "twitter:card", content: "summary_large_image" },
        ...STANDARD_DELNINGSBILD,
    ],
    links: [{ rel: "canonical", href: "https://ekorrit.se/integritetspolicy" }],
  }),
  component: IntegritetspolicyPage,
});

const avsnitt: { heading: string; body: string | string[]; id?: string }[] = [
  {
    heading: "Personuppgiftsansvarig",
    body: `${site.name} (org.nr ${site.orgNumber}) ansvarar för de personuppgifter som samlas in via denna webbplats.`,
  },
  {
    heading: "Kontaktformuläret",
    body: "När du skickar kontaktformuläret sparas ditt namn, dina kontaktuppgifter och ditt meddelande hos vår databasleverantör, så att vi kan besvara din förfrågan. Uppgifterna raderas när ärendet är avslutat.",
  },
  {
    id: "kakor",
    heading: "Kakor och besöksstatistik",
    body: [
      "Vår besöksstatistik använder inga kakor, lagrar ingenting på din enhet, sparar inga IP-adresser och identifierar inte dig. Vår driftleverantör samlar in uppgifterna åt oss. Statistiken visar besökta sidor, varifrån besökarna kommer, land, webbläsare, operativsystem och typ av enhet, besökets längd, sidhastighet, fel och klick på knappar och länkar. Detaljerade uppgifter sparas i 90 dagar och dagliga sammanställningar i ett år.",
      "Vi räknar grundläggande besöksstatistik för alla besökare, oavsett vad du väljer i vår cookiebanner: besökta sidor, tid på sidan, sidhastighet och fel. Där vi frågar först registrerar vi klick först efter att du har godkänt. På andra håll registrerar vi dem tills du säger nej. Om din webbläsare skickar en Global Privacy Control-signal registrerar vi dem aldrig.",
      "Ditt val sparas i din webbläsare i 6 månader efter att du nekat och 12 månader efter att du godkänt. Du kan ändra det när som helst via länken ”Cookie-inställningar” längst ner på sidan.",
      "Vår driftleverantör sätter en strikt nödvändig kaka. Den ser till att alla sidor du laddar kommer från samma version av webbplatsen. Den innehåller ingen information om dig och upphör inom 7 dagar.",
      "Webbplatsens typsnitt hämtas från Google Fonts. Då skickas din IP-adress och uppgifter om din webbläsare till Google, men inga kakor sätts.",
    ],
  },
  {
    heading: "Dina rättigheter",
    body: "Du har rätt att få veta vilka uppgifter vi har om dig, få felaktiga uppgifter rättade och be oss radera dem.",
  },
  {
    heading: "Kontakt",
    body: `Frågor om personuppgifter besvaras på ${site.email} eller ${site.phone}.`,
  },
];

function IntegritetspolicyPage() {
  return (
    <section className="section-y">
      <div className="mx-auto max-w-3xl px-4">
        <h1 className="text-4xl leading-tight md:text-5xl">Integritetspolicy</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
          Din integritet är viktig för oss. Här beskriver vi kort hur vi hanterar personuppgifter på den här webbplatsen.
        </p>
        <div className="mt-12 space-y-9">
          {avsnitt.map((a) => (
            <article key={a.heading} id={a.id} className="scroll-mt-28">
              <h2 className="text-xl">{a.heading}</h2>
              {(Array.isArray(a.body) ? a.body : [a.body]).map((stycke) => (
                <p key={stycke} className="mt-2.5 leading-relaxed text-muted-foreground">
                  {stycke}
                </p>
              ))}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
