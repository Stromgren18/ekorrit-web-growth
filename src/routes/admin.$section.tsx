import { createFileRoute, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Eye, Plus, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AdminShell } from "@/components/admin/AdminShell";
import { FaltForm } from "@/components/admin/EntityForm";
import { AdminJsonForm } from "@/components/admin/AdminJsonForms";
import { Forhandsvisning } from "@/components/admin/Forhandsvisning";
import { SortableAdminList } from "@/components/admin/SortableAdminList";
import { kanSortera } from "@/lib/admin/order";
import { useAdminEditor, useAdminNavigation } from "@/components/admin/AdminNavigation";
import { harAndringar } from "@/lib/admin/navigation";
import { arAdmin } from "@/lib/admin/auth";
import { radIdentitet, sparaUtkast, tabortUtkast } from "@/lib/admin/preview";
import { hittaSektion, SEKTIONER } from "@/lib/admin/sections";
import {
  forberedArtikel,
  skapaSlug,
  nyArtikelVarden,
  uniktSlug,
  valideraFalt,
} from "@/lib/admin/articleForm";
import {
  listaRader,
  sparaRad,
  sparaOrdning,
  sidNycklar,
  taBortRad,
  useUppdateraSajt,
  type Rad,
} from "@/lib/admin/api";

export const Route = createFileRoute("/admin/$section")({
  ssr: false,
  head: ({ params }) => {
    const title = `${hittaSektion(params.section)?.namn ?? "Innehåll"} – Admin | Ekorrit AB`;
    const description = "Hantera och redigera Ekorrit AB:s webbplatsinnehåll.";
    return { meta: [{ title }, { name: "description", content: description }, { property: "og:title", content: title }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] };
  },
  beforeLoad: async () => {
    if (!(await arAdmin())) {
      throw redirect({ to: "/admin/login" });
    }
  },
  component: SektionSida,
});

function SektionSida() {
  const { section } = Route.useParams();
  const sektion = hittaSektion(section) ?? SEKTIONER[0];
  if (!sektion) return null;

  return (
    <AdminShell>
      <h1 className="font-display text-2xl">{sektion.namn}</h1>
      <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{sektion.beskrivning}</p>
      <div className="mt-8">
        {sektion.slag === "tabell" ? (
          <TabellVy key={section} sektion={sektion} />
        ) : (
          <AdminJsonForm key={section} sektion={sektion} sidNycklar={[...sidNycklar]} />
        )}
      </div>
    </AdminShell>
  );
}

function TabellVy({ sektion }: { sektion: NonNullable<ReturnType<typeof hittaSektion>> }) {
  const [rader, setRader] = useState<Rad[] | null>(null);
  const [redigerar, setRedigerar] = useState<Rad | null>(null);
  const [original, setOriginal] = useState<Rad | null>(null);
  const [nyRad, setNyRad] = useState(false);
  const [sparar, setSparar] = useState(false);
  const [bekraftaRadering, setBekraftaRadering] = useState(false);
  const [meddelande, setMeddelande] = useState<string | null>(null);
  const [faltFel, setFaltFel] = useState<Record<string, string>>({});
  const [visarForhandsvisning, setVisarForhandsvisning] = useState(false);
  const [forhandsVersion, setForhandsVersion] = useState(0);
  const uppdateraSajt = useUppdateraSajt();
  const { overview } = useAdminNavigation();
  const tabell = sektion.tabell;
  const stangRedigering = () => {
    setRedigerar(null);
    setOriginal(null);
    setNyRad(false);
    setFaltFel({});
    setVisarForhandsvisning(false);
  };
  useAdminEditor({
    dirty: redigerar !== null && harAndringar(original, redigerar),
    discard: () => {
      if (tabell && redigerar) {
        tabortUtkast(tabell, radIdentitet(redigerar));
        if (original) tabortUtkast(tabell, radIdentitet(original));
      }
    },
    overview: stangRedigering,
  });

  /** Publik sökväg där posten syns – används för förhandsgranskningen. */
  const forhandsSokvag = (rad: Rad | null): string => {
    const slug = rad?.["slug"] ? String(rad["slug"]) : "";
    switch (sektion.tabell) {
      case "aktuellt":
        return slug ? `/aktuellt/${slug}` : "/aktuellt";
      case "tjanster":
        return slug ? `/tjanster/${slug}` : "/tjanster";
      case "kundreferenser":
        return "/kundreferenser";
      case "faq":
        return "/faq";
      case "dokument":
        return "/dokument";
      case "medarbetare":
        return "/medarbetare";
      default:
        return "/";
    }
  };

  const uppdateraUtkast = (rad: Rad) => {
    if (!tabell) return;
    sparaUtkast(tabell, radIdentitet(original ?? rad), rad);
    setForhandsVersion((v) => v + 1);
  };

  useEffect(() => {
    let aktivt = true;
    listaRader(sektion).then((data) => {
      if (aktivt) setRader(data);
    });
    return () => {
      aktivt = false;
    };
  }, [sektion]);

  if (rader === null) {
    return <p className="text-sm text-muted-foreground">Laddar…</p>;
  }

  async function spara(rad: Rad, arNy: boolean) {
    const arArtikel = sektion.nyckel === "aktuellt";
    const attSpara = (arArtikel ? forberedArtikel(rad) : rad) as Rad;
    if (sektion.nyckel === "kundreferenser") {
      // Databasen kräver kontaktperson, citat och slug; fyll dem från rubrik/ingress.
      const r = attSpara as Record<string, unknown>;
      const rubrik = String(r["company_name"] ?? "");
      if (!r["client_name"]) r["client_name"] = rubrik;
      if (!r["quote"]) r["quote"] = String(r["excerpt"] ?? "");
      if (!r["slug"]) r["slug"] = skapaSlug(rubrik);
    }
    const nyaFel = valideraFalt(sektion.falt ?? [], attSpara);

    if (arArtikel && !nyaFel["slug"]) {
      const slug = String(attSpara["slug"] ?? "");
      const finnsRedan = (rader ?? []).some(
        (befintlig) =>
          befintlig.id !== attSpara.id &&
          String(befintlig["slug"] ?? "").trim().toLowerCase() === slug.toLowerCase(),
      );
      if (finnsRedan) nyaFel["slug"] = "Länknamnet används redan. Välj ett annat.";
    }

    if (Object.keys(nyaFel).length > 0) {
      setRedigerar(attSpara);
      setFaltFel(nyaFel);
      setMeddelande("Kontrollera de markerade fälten innan du sparar.");
      const forstaFalt = Object.keys(nyaFel)[0];
      if (forstaFalt) {
        requestAnimationFrame(() => document.getElementById(forstaFalt)?.focus());
      }
      return;
    }

    setSparar(true);
    setMeddelande(null);
    setFaltFel({});
    const res = await sparaRad(sektion, attSpara, arNy);
    setSparar(false);
    if (!res.ok) {
      if (res.fel?.includes("aktuellt_slug_key")) {
        setFaltFel({ slug: "Länknamnet används redan. Välj ett annat." });
        setMeddelande("Kontrollera länknamnet innan du sparar.");
      } else {
        setMeddelande(`Kunde inte spara: ${res.fel}`);
      }
      return;
    }
    setRader(await listaRader(sektion));
    if (tabell) {
      tabortUtkast(tabell, radIdentitet(attSpara));
      if (original) tabortUtkast(tabell, radIdentitet(original));
    }
    stangRedigering();
    setMeddelande("Sparat!");
    uppdateraSajt();
  }

  async function taBort(id: string) {
    setBekraftaRadering(false);
    await taBortRad(sektion, id);
    setRader(await listaRader(sektion));
    setRedigerar(null);
    setNyRad(false);
    setMeddelande("Raderad.");
    uppdateraSajt();
  }

  async function sortera(nyaRader: Rad[]) {
    if (sparar) return;
    setSparar(true);
    setMeddelande(null);
    setRader(nyaRader);
    try {
      const res = await sparaOrdning(sektion, nyaRader);
      if (!res.ok) {
        setRader(await listaRader(sektion));
        setMeddelande(`Hela ordningen kunde inte sparas: ${res.fel} Listan visar den senast hämtade ordningen. Försök igen.`);
      } else {
        setMeddelande("Ordningen är sparad!");
      }
      uppdateraSajt();
    } finally {
      setSparar(false);
    }
  }

  function redigera(rad: Rad) {
    setRedigerar(rad);
    setOriginal(rad);
    setNyRad(false);
  }

  if (redigerar || nyRad) {
    const rad: Rad = redigerar ?? { id: "", ...(tomRad(sektion)) };
    return (
      <div>
      <Button type="button" variant="ghost" className="mb-4 rounded-full" onClick={overview} disabled={sparar}>
        <ArrowLeft className="size-4" aria-hidden /> Tillbaka
      </Button>
      <div className={visarForhandsvisning ? "grid gap-6 xl:grid-cols-[minmax(0,28rem)_1fr]" : ""}>
      <div className="max-w-2xl rounded-2xl border border-border bg-card p-6 shadow-sm">
        <h2 className="text-lg font-semibold">
          {nyRad ? (sektion.nyckel === "medarbetare" ? "Lägg till medarbetare" : "Ny post") : "Redigera"}
        </h2>
        <div className="mt-5">
          <FaltForm
            falt={sektion.falt ?? []}
            rad={rad}
            faltFel={faltFel}
            onAndra={(nyckel, varde) => {
              setFaltFel((prev) => {
                if (!prev[nyckel]) return prev;
                const nasta = { ...prev };
                delete nasta[nyckel];
                return nasta;
              });
              setMeddelande(null);
              setRedigerar((prev) => {
                if (!prev) return prev;
                const nasta = { ...prev, [nyckel]: varde };

                // Följ rubriken bara så länge länknamnet inte har ändrats manuellt.
                if (nyRad && sektion.nyckel === "aktuellt" && nyckel === "title") {
                  const befintligaRader = rader ?? [];
                  const tidigareAutomatiskt = uniktSlug(String(prev["title"] ?? ""), befintligaRader);
                  const nuvarandeSlug = String(prev["slug"] ?? "");
                  if (!nuvarandeSlug || nuvarandeSlug === tidigareAutomatiskt) {
                    nasta["slug"] = uniktSlug(String(varde ?? ""), befintligaRader);
                  }
                }

                if (visarForhandsvisning) uppdateraUtkast(nasta);
                return nasta;
              });
            }}
          />
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            className="rounded-full"
            disabled={sparar}
            onClick={() =>
              void spara({ ...rad, id: rad.id || `demo-${Date.now()}` }, nyRad || !rad.id)
            }
          >
            <Save className="size-4" aria-hidden /> {sparar ? "Sparar…" : "Spara"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="rounded-full"
            onClick={() => {
              if (visarForhandsvisning) {
                setVisarForhandsvisning(false);
              } else {
                uppdateraUtkast(rad);
                setVisarForhandsvisning(true);
              }
            }}
          >
            <Eye className="size-4" aria-hidden />
            {visarForhandsvisning ? "Stäng förhandsgranskning" : "Förhandsgranska"}
          </Button>
          <Button
            variant="outline"
            className="rounded-full"
            onClick={overview}
          >
            Avbryt
          </Button>
          {!nyRad && rad.id ? (
            <Button
              variant="ghost"
              className="rounded-full text-destructive"
              onClick={() => setBekraftaRadering(true)}
            >
              Radera
            </Button>
          ) : null}
        </div>
        {meddelande ? <p className="mt-3 text-sm text-muted-foreground">{meddelande}</p> : null}
      </div>
      </div>
      {visarForhandsvisning ? (
        <Forhandsvisning
          sokvag={forhandsSokvag(rad)}
          version={forhandsVersion}
          onStang={() => setVisarForhandsvisning(false)}
        />
      ) : null}
      <AlertDialog open={bekraftaRadering} onOpenChange={setBekraftaRadering}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>
              Radera "{String(rad[sektion.rubrikNyckel] ?? "posten")}"?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Posten tas bort permanent och försvinner från webbplatsen. Du kan inte ångra
              raderingen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Avbryt</AlertDialogCancel>
            <AlertDialogAction
              className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (rad.id) void taBort(rad.id);
              }}
            >
              Radera
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground" role="status">{sparar ? "Sparar ordningen…" : `${rader.length} poster`}</p>
        <Button size="sm" className="rounded-full" disabled={sparar} onClick={() => {
          const ny: Rad = { id: "", ...tomRad(sektion) };
          if (kanSortera(sektion.nyckel)) ny["sort_order"] = Math.max(0, ...rader.map((rad) => Number(rad["sort_order"] ?? 0))) + 1;
          setOriginal(ny);
          setRedigerar(ny);
          setNyRad(true);
        }}>
          <Plus className="size-4" aria-hidden />
          {sektion.nyckel === "medarbetare" ? "Lägg till medarbetare" : "Ny post"}
        </Button>
      </div>
      {kanSortera(sektion.nyckel) ? (
        <SortableAdminList rader={rader} rubrikNyckel={sektion.rubrikNyckel} disabled={sparar} onRedigera={redigera} onSortera={(nya) => void sortera(nya)} />
      ) : (
      <ul className="mt-4 divide-y divide-border/60 overflow-hidden rounded-2xl border border-border bg-card">
        {rader.map((rad) => (
          <li key={rad.id}>
            <Button variant="ghost"
              type="button"
              className="flex h-auto w-full items-center justify-between gap-3 rounded-none px-5 py-3.5 text-left transition-colors hover:bg-secondary/60"
              onClick={() => redigera(rad)}
            >
              <span className="truncate text-sm font-medium">
                {String(rad[sektion.rubrikNyckel] ?? rad.id)}
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">Redigera →</span>
            </Button>
          </li>
        ))}
        {rader.length === 0 ? (
          <li className="px-5 py-6 text-sm text-muted-foreground">Inga poster ännu.</li>
        ) : null}
      </ul>
      )}
      {meddelande ? <p role="status" className="mt-3 text-sm text-muted-foreground">{meddelande}</p> : null}
    </div>
  );
}


function tomRad(sektion: NonNullable<ReturnType<typeof hittaSektion>>): Record<string, unknown> {
  const falt = sektion.falt ?? [];
  const ut: Record<string, unknown> = {};
  for (const f of falt) {
    if (f.typ === "boolean") ut[f.nyckel] = false;
    else if (f.typ === "number") ut[f.nyckel] = null;
    else if (f.typ === "select") ut[f.nyckel] = f.alternativ?.[0] ?? "";
    else if (f.typ === "stringList") ut[f.nyckel] = [];
    else if (f.typ === "repeat") ut[f.nyckel] = [];
    else if (f.typ === "image") ut[f.nyckel] = null;
    else ut[f.nyckel] = "";
  }
  if (sektion.nyckel === "aktuellt") Object.assign(ut, nyArtikelVarden());
  return ut;
}

