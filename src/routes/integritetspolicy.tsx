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
      { property: "og:url", content: "https://ekorrit.frilansnorr.se/integritetspolicy" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://ekorrit.frilansnorr.se/integritetspolicy" }],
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
    body: "När du skickar kontaktformuläret sparas ditt namn, dina kontaktuppgifter och ditt meddelande hos vår databasleverantör Supabase, så att vi kan besvara din förfrågan. Uppgifterna raderas när ärendet är avslutat.",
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
]; id?: string }[] = [
  {
    heading: "Personuppgiftsansvarig",
    body: `${site.name} (org.nr ${site.orgNumber}) är personuppgiftsansvarig för de uppgifter som behandlas inom våra uppdrag och på denna webbplats.`,
  },
  {
    heading: "Vilka uppgifter vi behandlar",
    body: "Vi behandlar kontaktuppgifter som namn, företag, e-post och telefonnummer samt de bokförings- och löneunderlag som krävs för att utföra våra uppdrag.",
  },
  {
    heading: "Varför vi behandlar dem",
    body: "Uppgifterna används för att fullgöra avtal med dig som kund, för att kunna svara på förfrågningar och för att uppfylla de krav som bokföringslagen och penningtvättslagen ställer på oss.",
  },
  {
    heading: "Hur länge vi sparar uppgifterna",
    body: "Underlag som omfattas av bokföringslagen sparas i sju år. Övriga kontaktuppgifter sparas så länge det finns en kundrelation eller ett berättigat intresse.",
  },
  {
    heading: "Kontaktformuläret",
    body: "När du skickar kontaktformuläret sparas ditt namn, dina kontaktuppgifter och ditt meddelande hos vår databasleverantör Supabase, så att vi kan besvara din förfrågan. Uppgifterna raderas när ärendet är avslutat och de inte längre behövs.",
  },
  {
    id: "kakor",
    heading: "Kakor och besöksstatistik",
    body: [
      "Vår besöksstatistik använder inga kakor, lagrar ingenting på din enhet, sparar inga IP-adresser och identifierar inte dig som besökare. Vår driftleverantör samlar in uppgifterna åt oss.",
      "Statistiken visar vilka sidor som besöks, varifrån besökarna kommer, land, webbläsare, operativsystem och typ av enhet, hur länge besöket varar, hur snabbt sidorna laddas, fel som uppstår samt vilka knappar och länkar som klickas. Detaljerade uppgifter sparas i 90 dagar och dagliga sammanställningar i ett år.",
      "Där vi frågar först registrerar vi klick först efter att du har godkänt. På andra håll registrerar vi dem tills du säger nej. Om din webbläsare skickar en Global Privacy Control-signal registrerar vi dem aldrig. Ditt val sparas i din webbläsare i 6 månader efter att du nekat och 12 månader efter att du godkänt, och du kan ändra det när som helst via länken ”Cookie-inställningar” längst ner på sidan.",
      "Vi räknar grundläggande besöksstatistik för alla besökare, oavsett vad du väljer i vår cookiebanner: besökta sidor, tid på sidan, sidhastighet och fel. Det sker utan kakor och utan att identifiera dig.",
      "Vår driftleverantör sätter en strikt nödvändig kaka. Den ser till att alla sidor du laddar kommer från samma version av webbplatsen. Den innehåller ingen information om dig och upphör inom 7 dagar.",
      "Webbplatsens typsnitt hämtas från Google Fonts. Då skickas din IP-adress och uppgifter om din webbläsare till Google, men inga kakor sätts.",
      "Administratörer som loggar in för att redigera webbplatsen får sin inloggning sparad i webbläsaren via Supabase. Det berör inte vanliga besökare.",
    ],
  },
  {
    heading: "Dina rättigheter",
    body: "Du har rätt att begära ett registerutdrag, få felaktiga uppgifter rättade och i vissa fall få uppgifter raderade. Kontakta oss om du vill använda någon av dessa rättigheter.",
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
