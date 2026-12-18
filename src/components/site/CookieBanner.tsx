import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import { Switch } from "@/components/ui/switch";
import { needsAnswer, onConsentChange, readChoice, saveChoices, type Purpose } from "@/lib/consent";
import { arLankforhandsvisning } from "@/lib/linkPreview";

const ANDAMAL: Purpose[] = ["analytics"];
const OPPNA_HANDELSE = "oppna-cookieinstallningar";
const POLICY_SIDA = "/integritetspolicy";

/** Öppnar cookie-inställningarna från en länk var som helst på sajten. */
export function oppnaCookieinstallningar() {
  window.dispatchEvent(new Event(OPPNA_HANDELSE));
}

type Lage = "fraga" | "installningar" | null;

const knappPrimar =
  "inline-flex flex-1 items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const knappDiskret =
  "inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function CookieBanner() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [lage, setLage] = useState<Lage>(null);
  // Öppnad via länken i sidfoten: besökaren har redan svarat och får avbryta.
  const [manuell, setManuell] = useState(false);
  const [statistik, setStatistik] = useState(false);
  const [integritetssignal, setIntegritetssignal] = useState(false);
  const rutaRef = useRef<HTMLDivElement>(null);
  const manuellRef = useRef(false);
  manuellRef.current = manuell;

  const visaInstallningar = (viaLank: boolean) => {
    setIntegritetssignal(
      (navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl === true,
    );
    setStatistik(readChoice("analytics") === "granted");
    setManuell(viaLank);
    setLage("installningar");
  };

  useEffect(() => {
    // The banner starts hidden during SSR. Preview crawlers keep it hidden;
    // no consent is saved and tracking permissions remain unchanged.
    if (arLankforhandsvisning(navigator.userAgent)) return;
    let aktiv = true;
    const kontrollera = () => {
      void needsAnswer(ANDAMAL).then((behovs) => {
        if (!aktiv) return;
        setLage((nu) => {
          if (behovs) return nu ?? "fraga";
          return manuellRef.current ? nu : null;
        });
      });
    };
    kontrollera();
    const avprenumerera = onConsentChange(kontrollera);
    const oppna = () => visaInstallningar(true);
    window.addEventListener(OPPNA_HANDELSE, oppna);
    return () => {
      aktiv = false;
      avprenumerera();
      window.removeEventListener(OPPNA_HANDELSE, oppna);
    };
  }, []);

  const oppen = lage !== null;
  // På policysidan är rutan en vanlig panel så att texten går att läsa före valet.
  const blockerar = oppen && pathname !== POLICY_SIDA;

  useEffect(() => {
    if (!blockerar) return;
    const sajt = document.getElementById("sajt-rot");
    const tidigareOverflow = document.documentElement.style.overflow;
    sajt?.setAttribute("inert", "");
    document.documentElement.style.overflow = "hidden";
    rutaRef.current?.querySelector<HTMLElement>("button, a[href]")?.focus({ preventScroll: true });
    return () => {
      sajt?.removeAttribute("inert");
      document.documentElement.style.overflow = tidigareOverflow;
    };
  }, [blockerar, lage]);

  useEffect(() => {
    if (!oppen || blockerar) return;
    const ruta = rutaRef.current;
    if (!ruta) return;
    const uppdatera = () => {
      document.body.style.paddingBottom = `${ruta.offsetHeight}px`;
    };
    uppdatera();
    const observer = new ResizeObserver(uppdatera);
    observer.observe(ruta);
    return () => {
      observer.disconnect();
      document.body.style.paddingBottom = "";
    };
  }, [oppen, blockerar, lage]);

  if (!oppen) return null;

  const stang = () => {
    setManuell(false);
    setLage(null);
  };
  const svara = (godkann: boolean) => {
    saveChoices({ analytics: godkann ? "granted" : "denied" });
    stang();
  };

  const hallFokus = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!blockerar || event.key !== "Tab") return;
    const element = Array.from(
      rutaRef.current?.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]") ?? [],
    );
    const forsta = element[0];
    const sista = element[element.length - 1];
    if (!forsta || !sista) return;
    if (event.shiftKey && document.activeElement === forsta) {
      event.preventDefault();
      sista.focus({ preventScroll: true });
    } else if (!event.shiftKey && document.activeElement === sista) {
      event.preventDefault();
      forsta.focus({ preventScroll: true });
    }
  };

  const innehall =
    lage === "fraga" ? (
      <>
        <h2 id="cookie-rubrik" className="font-display text-xl text-foreground">
          Vi värnar om din integritet
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Vi räknar besök utan att identifiera dig. Om du godkänner mäter vi även klick. Det hjälper oss att
          förbättra webbplatsen. Läs mer i vår{" "}
          <Link to="/integritetspolicy" hash="kakor" className="font-medium text-foreground underline underline-offset-4">
            integritetspolicy
          </Link>
          .
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <button type="button" className={knappPrimar} onClick={() => svara(false)}>
            Neka alla
          </button>
          <button type="button" className={knappPrimar} onClick={() => svara(true)}>
            Godkänn alla
          </button>
        </div>
        <div className="mt-2 flex justify-center">
          <button type="button" className={knappDiskret} onClick={() => visaInstallningar(false)}>
            Cookie-inställningar
          </button>
        </div>
      </>
    ) : (
      <>
        <h2 id="cookie-rubrik" className="font-display text-xl text-foreground">
          Cookie-inställningar
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          Välj vad du vill tillåta. Du kan ändra dig när som helst via länken längst ner på sidan. Läs mer i vår{" "}
          <Link to="/integritetspolicy" hash="kakor" className="font-medium text-foreground underline underline-offset-4">
            integritetspolicy
          </Link>
          .
        </p>
        {integritetssignal && (
          <p className="mt-3 rounded-2xl bg-muted px-4 py-3 text-sm text-foreground">
            Din webbläsare skickar en integritetssignal (Global Privacy Control). Den gäller här, så statistiken
            är avstängd.
          </p>
        )}
        <ul className="mt-4 divide-y divide-border rounded-2xl border border-border">
          <li className="flex items-start justify-between gap-4 p-4">
            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground">Nödvändiga</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Krävs för att webbplatsen ska fungera och sparar ditt val här. Vi räknar besök utan att
                identifiera dig.
              </p>
            </div>
            <span className="shrink-0 text-xs font-medium text-muted-foreground">Alltid på</span>
          </li>
          <li className="flex items-start justify-between gap-4 p-4">
            <div className="min-w-0">
              <p id="cookie-statistik" className="text-sm font-medium text-foreground">
                Statistik, tillhandahålls av vår driftleverantör
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Mäter vilka knappar och länkar som används, så att vi kan förbättra webbplatsen.
              </p>
            </div>
            <Switch
              className="shrink-0"
              aria-labelledby="cookie-statistik"
              checked={!integritetssignal && statistik}
              disabled={integritetssignal}
              onCheckedChange={setStatistik}
            />
          </li>
        </ul>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            className={knappPrimar}
            onClick={() => svara(!integritetssignal && statistik)}
          >
            Spara mina val
          </button>
          {manuell && (
            <button type="button" className={knappDiskret} onClick={stang}>
              Avbryt
            </button>
          )}
        </div>
      </>
    );

  if (blockerar) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-foreground/55 p-4">
        <div
          ref={rutaRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-rubrik"
          onKeyDown={hallFokus}
          className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-card p-6 shadow-2xl sm:p-8"
        >
          {innehall}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={rutaRef}
      role="region"
      aria-labelledby="cookie-rubrik"
      className="fixed inset-x-0 bottom-0 z-[100] max-h-[70vh] overflow-y-auto border-t border-border bg-card px-4 py-5 shadow-2xl"
    >
      <div className="mx-auto max-w-2xl">{innehall}</div>
    </div>
  );
}
