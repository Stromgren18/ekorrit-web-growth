import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  DndContext, closestCenter, KeyboardSensor, MouseSensor, TouchSensor, useSensor, useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Eye, GripVertical, Plus, Save, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { FaltForm } from "@/components/admin/EntityForm";
import { Forhandsvisning } from "@/components/admin/Forhandsvisning";
import { useAdminEditor, useAdminNavigation } from "@/components/admin/AdminNavigation";
import { hamtaJson, sparaJson, useUppdateraSajt } from "@/lib/admin/api";
import { sparaUtkast, tabortUtkast } from "@/lib/admin/preview";
import { fastPlats, medFast } from "@/lib/content/fastAvsnitt";
import { LANKTIPS } from "@/lib/admin/lanktips";
import type { Sektion } from "@/lib/admin/sections";

type EnkelTyp = "text" | "textarea" | "email" | "tel" | "url" | "image" | "stringList";
type EnkelFalt = {
  path: string[];
  label: string;
  typ: EnkelTyp;
  krav?: boolean;
  hjalp?: string;
  placeholder?: string;
  original?: boolean;
};
type UpprepatFalt = {
  path: string[];
  label: string;
  singular: string;
  falt: { nyckel: string; label: string; typ?: Exclude<EnkelTyp, "stringList">; krav?: boolean }[];
  /** En fast box som inte kan tas bort men flyttas bland de övriga; platsen sparas som ett tal under platsPath. */
  fast?: { titel: string; not: string; platsPath: string[]; falt: EnkelFalt[] };
};
type Grupp = { titel: string; beskrivning?: string; falt: (EnkelFalt | UpprepatFalt)[] };

const SIDNAMN: Record<string, string> = {
  hem: "Startsida",
  "om-oss": "Om oss",
  tjanster: "Tjänster",
  kundreferenser: "Kundreferenser",
  medarbetare: "Medarbetare",
  faq: "Frågor & svar",
  aktuellt: "Aktuellt",
  dokument: "Dokument",
  kontakt: "Kontakt",
};

const hero = (intro = true): Grupp => ({
  titel: "Sidhuvud",
  beskrivning: "Det första besökaren ser högst upp på sidan.",
  falt: [
    { path: ["hero", "eyebrow"], label: "Liten rubrik", typ: "text" },
    { path: ["hero", "title"], label: "Huvudrubrik", typ: "text", krav: true },
    { path: ["hero", intro ? "intro" : "subtitle"], label: "Inledning", typ: "textarea", krav: true },
  ],
});

const enklaSidor = ["tjanster", "kundreferenser", "medarbetare", "faq", "aktuellt", "dokument", "kontakt"];
const SIDSCHEMAN: Record<string, Grupp[]> = Object.fromEntries(enklaSidor.map((s) => [s, [hero()]]));
SIDSCHEMAN["hem"] = [
  {
    ...hero(false),
    falt: [
      ...hero(false).falt,
      { path: ["hero", "image"], label: "Bakgrundsbild", typ: "image", original: true },
      { path: ["hero", "imageAlt"], label: "Bildbeskrivning", typ: "text", hjalp: "Beskriv bilden kort för personer som använder skärmläsare." },
    ],
  },
  {
    titel: "Tjänster på startsidan",
    falt: [
      { path: ["tjanster", "eyebrow"], label: "Liten rubrik", typ: "text" },
      { path: ["tjanster", "title"], label: "Rubrik", typ: "text" },
      { path: ["tjanster", "intro"], label: "Inledning", typ: "textarea" },
    ],
  },
  {
    titel: "Kundreferenser",
    falt: [
      { path: ["referenser", "eyebrow"], label: "Liten rubrik", typ: "text" },
      { path: ["referenser", "title"], label: "Rubrik", typ: "text" },
    ],
  },
  {
    titel: "Aktuellt",
    falt: [
      { path: ["aktuellt", "eyebrow"], label: "Liten rubrik", typ: "text" },
      { path: ["aktuellt", "title"], label: "Rubrik", typ: "text" },
    ],
  },
];
SIDSCHEMAN["om-oss"] = [
  hero(),
  {
    titel: "Avsnitt med text och bild",
    beskrivning: "Varje box är ett avsnitt på sidan med text och bild sida vid sida. Dra i handtaget med sex prickar för att ändra ordningen – bilden hamnar omväxlande till vänster och höger. ”Om företaget” finns alltid med, övriga avsnitt är valfria.",
    falt: [{
      path: ["avsnitt"], label: "Avsnitt", singular: "avsnitt",
      fast: {
        titel: "Om företaget (text och bild)",
        not: "Fast avsnitt – kan flyttas men inte tas bort. Nyckeltalen längre ned visas under den här texten.",
        platsPath: ["bodyPlats"],
        falt: [
          { path: ["body", "title"], label: "Rubrik", typ: "text" },
          { path: ["body", "stycken"], label: "Textstycken", typ: "stringList", hjalp: `Skriv ett textstycke per rad. ${LANKTIPS}` },
          { path: ["bild", "url"], label: "Bild", typ: "image" },
          { path: ["bild", "alt"], label: "Bildbeskrivning (för skärmläsare)", typ: "text" },
        ],
      },
      falt: [
        { nyckel: "title", label: "Underrubrik" },
        { nyckel: "text", label: "Text", typ: "textarea" },
        { nyckel: "bild", label: "Bild", typ: "image" },
        { nyckel: "bildAlt", label: "Bildbeskrivning (för skärmläsare)" },
      ],
    }],
  },
  {
    titel: "Fotogalleri",
    beskrivning: "Valfritt. Bilderna visas i ett rutnät längst ned på sidan, ovanför kontaktuppmaningen.",
    falt: [{ path: ["galleri"], label: "Galleri", singular: "bild", falt: [
      { nyckel: "url", label: "Bild", typ: "image" },
      { nyckel: "alt", label: "Bildbeskrivning (för skärmläsare)" },
      { nyckel: "bildtext", label: "Bildtext under bilden (valfri)" },
    ] }],
  },
  {
    titel: "Nyckeltal",
    beskrivning: "Visas under texten i avsnittet ”Om företaget”.",
    falt: [{ path: ["nyckeltal"], label: "Nyckeltal", singular: "nyckeltal", falt: [
      { nyckel: "label", label: "Beskrivning", krav: true },
      { nyckel: "varde", label: "Värde", krav: true },
    ] }],
  },
  {
    titel: "Våra värderingar",
    falt: [{ path: ["varderingar"], label: "Värderingar", singular: "värdering", falt: [
      { nyckel: "title", label: "Rubrik", krav: true },
      { nyckel: "body", label: "Text", typ: "textarea", krav: true },
    ] }],
  },
];

const SITESCHEMA: Grupp[] = [
  { titel: "Grunduppgifter", falt: [
    { path: ["name"], label: "Företagsnamn", typ: "text", krav: true },
    { path: ["tagline"], label: "Slogan", typ: "text" },
    { path: ["description"], label: "Företagsbeskrivning", typ: "textarea" },
    { path: ["phone"], label: "Telefon", typ: "tel", krav: true, placeholder: "+46…" },
    { path: ["email"], label: "E-post", typ: "email", krav: true },
    { path: ["orgNumber"], label: "Organisationsnummer", typ: "text", krav: true, placeholder: "XXXXXX-XXXX" },
  ] },
  { titel: "Sociala medier", falt: [
    { path: ["social", "instagram"], label: "Instagram-länk", typ: "url", placeholder: "https://instagram.com/…" },
    { path: ["social", "facebook"], label: "Facebook-länk", typ: "url", placeholder: "https://facebook.com/…" },
  ] },
  { titel: "Kontor", beskrivning: "Kontaktuppgifter som visas på kontakt- och sidfoten.", falt: [
    { path: ["offices"], label: "Kontor", singular: "kontor", falt: [
      { nyckel: "city", label: "Ort", krav: true },
      { nyckel: "role", label: "Beskrivning", krav: true },
      { nyckel: "street", label: "Gatuadress", krav: true },
      { nyckel: "postal", label: "Postnummer och ort", krav: true },
      { nyckel: "phone", label: "Telefon", typ: "tel", krav: true },
      { nyckel: "email", label: "E-post", typ: "email", krav: true },
    ] },
  ] },
  { titel: "Certifieringar", falt: [
    { path: ["certifications"], label: "Certifieringar", singular: "certifiering", falt: [
      { nyckel: "name", label: "Namn", krav: true },
      { nyckel: "note", label: "Kort beskrivning" },
      { nyckel: "logo_url", label: "Logga", typ: "image" },
    ] },
  ] },
  { titel: "Kontaktuppmaning", beskrivning: "Texten som återkommer längst ned på flera sidor.", falt: [
    { path: ["cta", "title"], label: "Rubrik", typ: "text", krav: true },
    { path: ["cta", "body"], label: "Text", typ: "textarea", krav: true },
  ] },
];

function arUpprepat(falt: EnkelFalt | UpprepatFalt): falt is UpprepatFalt {
  return "falt" in falt;
}
function hamta(objekt: Record<string, unknown>, path: string[]): unknown {
  return path.reduce<unknown>((varde, nyckel) =>
    varde && typeof varde === "object" ? (varde as Record<string, unknown>)[nyckel] : undefined, objekt);
}
function satt(objekt: Record<string, unknown>, path: string[], varde: unknown): Record<string, unknown> {
  const kopia = structuredClone(objekt);
  let mal: Record<string, unknown> = kopia;
  path.forEach((nyckel, i) => {
    if (i === path.length - 1) mal[nyckel] = varde;
    else {
      const nasta = mal[nyckel];
      mal[nyckel] = nasta && typeof nasta === "object" && !Array.isArray(nasta) ? nasta : {};
      mal = mal[nyckel] as Record<string, unknown>;
    }
  });
  return kopia;
}

export function AdminJsonForm({ sektion, sidNycklar }: { sektion: Sektion; sidNycklar: string[] }) {
  const site = sektion.sidnyckel === "site";
  const [vald, setVald] = useState(site ? "site" : sidNycklar[0] ?? "hem");
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [smutsig, setSmutsig] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [sparar, setSparar] = useState(false);
  const [visarForhandsvisning, setVisarForhandsvisning] = useState(false);
  const [forhandsVersion, setForhandsVersion] = useState(0);
  const uppdateraSajt = useUppdateraSajt();
  const laddning = useRef(0);

  /** Utkastet lagras under tabellnamnet ("sidor"/"site") + vald nyckel. */
  const utkastTabell = site ? "site" : "sidor";
  const utkastId = site ? "site" : vald;
  const forhandsSokvag = site ? "/kontakt" : vald === "hem" ? "/" : `/${vald}`;
  const { confirmLeave } = useAdminNavigation();
  useAdminEditor({
    dirty: smutsig,
    discard: () => tabortUtkast(utkastTabell, utkastId),
    overview: () => {
      const id = ++laddning.current;
      setData(null);
      setSmutsig(false);
      setStatus(null);
      setVisarForhandsvisning(false);
      hamtaJson(sektion, vald).then((varde) => {
        if (id === laddning.current) setData(structuredClone(varde));
      });
    },
  });

  const uppdateraUtkast = (varde: Record<string, unknown>) => {
    sparaUtkast(utkastTabell, utkastId, varde);
    setForhandsVersion((v) => v + 1);
  };

  useEffect(() => {
    const id = ++laddning.current;
    setData(null);
    setStatus(null);
    hamtaJson(sektion, vald).then((varde) => {
      if (id === laddning.current) {
        setData(structuredClone(varde));
        setSmutsig(false);
      }
    });
  }, [sektion, vald]);

  const andra = (path: string[], varde: unknown) => {
    setData((nu) => {
      if (!nu) return nu;
      const nasta = satt(nu, path, varde);
      if (visarForhandsvisning) uppdateraUtkast(nasta);
      return nasta;
    });
    setSmutsig(true);
    setStatus("Osparade ändringar");
  };

  async function spara(event: FormEvent) {
    event.preventDefault();
    if (!data) return;
    setSparar(true);
    setStatus("Sparar…");
    const resultat = await sparaJson(sektion, vald, data);
    setSparar(false);
    if (resultat.ok) {
      tabortUtkast(utkastTabell, utkastId);
      setSmutsig(false);
      setStatus("Sparat");
      uppdateraSajt();
    } else setStatus(`Kunde inte spara: ${resultat.fel}`);
  }

  function bytSida(ny: string) {
    if (ny === vald) return;
    if (!confirmLeave()) return;
    setVisarForhandsvisning(false);
    setVald(ny);
  }

  const grupper = site ? SITESCHEMA : SIDSCHEMAN[vald] ?? [hero()];
  return (
    <div className={visarForhandsvisning ? "grid gap-6 xl:grid-cols-[minmax(0,36rem)_1fr]" : "max-w-4xl"}>
      {!site ? (
        <div className={visarForhandsvisning ? "mb-6 xl:col-span-2" : "mb-6"}>
          <Label htmlFor="sidval">Välj sida att redigera</Label>
          <select id="sidval" value={vald} onChange={(e) => bytSida(e.target.value)} className="mt-2 h-11 w-full max-w-sm rounded-xl border border-input bg-background px-3 text-sm">
            {sidNycklar.map((nyckel) => <option key={nyckel} value={nyckel}>{SIDNAMN[nyckel] ?? nyckel}</option>)}
          </select>
        </div>
      ) : null}

      {data ? (
        <form onSubmit={spara} className="space-y-6">
          {grupper.map((grupp) => (
            <section key={grupp.titel} className="rounded-2xl border border-border bg-card p-5 shadow-sm md:p-6">
              <h2 className="text-lg font-semibold">{grupp.titel}</h2>
              {grupp.beskrivning ? <p className="mt-1 text-sm text-muted-foreground">{grupp.beskrivning}</p> : null}
              <div className="mt-5 space-y-5">
                {grupp.falt.map((falt) => arUpprepat(falt) ? (
                  <UpprepadLista
                    key={falt.path.join(".")}
                    falt={falt}
                    varde={hamta(data, falt.path)}
                    onAndra={(v) => andra(falt.path, v)}
                    {...(falt.fast ? { fast: {
                      titel: falt.fast.titel,
                      not: falt.fast.not,
                      plats: hamta(data, falt.fast.platsPath),
                      onPlats: (p: number) => andra(falt.fast?.platsPath ?? [], p),
                      innehall: falt.fast.falt.map((del) => (
                        <EnkeltFalt key={del.path.join(".")} falt={del} varde={hamta(data, del.path)} onAndra={(v) => andra(del.path, v)} />
                      )),
                    } } : {})}
                  />
                ) : (
                  <EnkeltFalt key={falt.path.join(".")} falt={falt} varde={hamta(data, falt.path)} onAndra={(v) => andra(falt.path, v)} />
                ))}
              </div>
            </section>
          ))}
          <div className="sticky bottom-3 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card/95 p-3 shadow-lg backdrop-blur">
            <Button type="submit" className="rounded-full" disabled={sparar || !smutsig}>
              <Save className="size-4" aria-hidden /> {sparar ? "Sparar…" : "Spara ändringar"}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => {
                if (visarForhandsvisning) {
                  setVisarForhandsvisning(false);
                } else if (data) {
                  uppdateraUtkast(data);
                  setVisarForhandsvisning(true);
                }
              }}
            >
              <Eye className="size-4" aria-hidden />
              {visarForhandsvisning ? "Stäng förhandsgranskning" : "Förhandsgranska"}
            </Button>
            <p className="text-sm text-muted-foreground" role="status">{status ?? "Alla ändringar är sparade"}</p>
          </div>
        </form>
      ) : <p className="text-sm text-muted-foreground">Laddar innehåll…</p>}
      {visarForhandsvisning ? (
        <Forhandsvisning
          sokvag={forhandsSokvag}
          version={forhandsVersion}
          onStang={() => setVisarForhandsvisning(false)}
        />
      ) : null}
    </div>
  );
}

function EnkeltFalt({ falt, varde, onAndra }: { falt: EnkelFalt; varde: unknown; onAndra: (v: unknown) => void }) {
  const id = falt.path.join("-");
  if (falt.typ === "image") {
    const formularFalt = {
      nyckel: "value",
      label: falt.label,
      typ: "image" as const,
      ...(falt.hjalp ? { hjalp: falt.hjalp } : {}),
      ...(falt.original ? { original: true } : {}),
    };
    return <FaltForm falt={[formularFalt]} rad={{ id, value: varde }} onAndra={(_, v) => onAndra(v)} />;
  }
  if (falt.typ === "stringList") {
    const formularFalt = { nyckel: "value", label: falt.label, typ: "stringList" as const, ...(falt.hjalp ? { hjalp: falt.hjalp } : {}) };
    return <FaltForm falt={[formularFalt]} rad={{ id, value: varde }} onAndra={(_, v) => onAndra(v)} />;
  }
  const arOrganisationsnummer = falt.path.length === 1 && falt.path[0] === "orgNumber";
  const gemensamt = {
    id,
    required: falt.krav,
    value: String(varde ?? ""),
    placeholder: falt.placeholder,
    ...(arOrganisationsnummer ? { pattern: "[0-9]{6}-?[0-9]{4}", title: "Ange tio siffror, med eller utan bindestreck." } : {}),
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onAndra(e.target.value),
  };
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{falt.label}</Label>
      {falt.typ === "textarea" ? <Textarea {...gemensamt} rows={4} className="rounded-xl" /> : <Input {...gemensamt} type={falt.typ} className="rounded-xl" />}
      {falt.hjalp || falt.typ === "textarea" ? <p className="text-xs text-muted-foreground">{[falt.hjalp, falt.typ === "textarea" ? LANKTIPS : ""].filter(Boolean).join(" ")}</p> : null}
    </div>
  );
}

/** En box i en upprepad lista som kan dras till en ny plats med handtaget. */
function SorterbarPost({ id, rubrik, not, flyttbar, onTaBort, children }: { id: string; rubrik: string; not?: string; flyttbar: boolean; onTaBort?: () => void; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), transition }} className={`relative rounded-xl border border-border bg-card p-4 ${isDragging ? "z-10 shadow-lg ring-1 ring-border" : ""}`}>
      <div className="mb-4 flex items-center gap-2">
        {flyttbar ? (
          <Button ref={setActivatorNodeRef} type="button" variant="ghost" size="icon" {...attributes} {...listeners} aria-label={`Flytta ${rubrik}`} title="Dra för att byta plats" className="-ml-2 shrink-0 touch-none cursor-grab text-muted-foreground active:cursor-grabbing">
            <GripVertical aria-hidden />
          </Button>
        ) : null}
        <h3 className="min-w-0 flex-1 font-medium">{rubrik}</h3>
        {onTaBort ? (
          <Button type="button" variant="ghost" size="sm" className="shrink-0 rounded-full text-destructive" onClick={onTaBort} aria-label={`Ta bort ${rubrik}`}>
            <Trash2 className="size-4" aria-hidden /> Ta bort
          </Button>
        ) : null}
      </div>
      {not ? <p className="-mt-2 mb-4 text-xs text-muted-foreground">{not}</p> : null}
      {children}
    </div>
  );
}

const FAST_ID = "fast-box";
type FastBox = { titel: string; not: string; plats: unknown; onPlats: (plats: number) => void; innehall: ReactNode };

function UpprepadLista({ falt, varde, onAndra, fast }: { falt: UpprepatFalt; varde: unknown; onAndra: (v: unknown) => void; fast?: FastBox }) {
  const poster = Array.isArray(varde) ? varde as Record<string, unknown>[] : [];
  const [radera, setRadera] = useState<number | null>(null);
  // Stabila lokala id:n per box så att dra-och-släpp och fältfokus följer med när ordningen ändras.
  const ids = useRef<string[]>([]);
  const raknare = useRef(0);
  while (ids.current.length < poster.length) ids.current.push(`${falt.path.join("-")}-box-${raknare.current++}`);
  ids.current.length = poster.length;
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const namn = falt.singular.charAt(0).toUpperCase() + falt.singular.slice(1);
  // Den fasta boxen ingår i samma ordning som de övriga; dess plats sparas som ett eget tal.
  const plats = fast ? fastPlats(fast.plats, poster.length) : -1;
  const ordning = fast ? medFast(ids.current, FAST_ID, plats) : [...ids.current];
  function slapp({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const fran = ordning.indexOf(String(active.id));
    const till = ordning.indexOf(String(over.id));
    if (fran < 0 || till < 0) return;
    const ny = arrayMove(ordning, fran, till);
    const nyaIds = ny.filter((id) => id !== FAST_ID);
    const gamlaIds = ids.current;
    const nyaPoster = nyaIds
      .map((id) => poster[gamlaIds.indexOf(id)])
      .filter((post): post is Record<string, unknown> => post !== undefined);
    const posterFlyttade = nyaIds.some((id, i) => id !== gamlaIds[i]);
    ids.current = nyaIds;
    if (posterFlyttade) onAndra(nyaPoster);
    if (fast) {
      const nyPlats = ny.indexOf(FAST_ID);
      if (nyPlats !== plats) fast.onPlats(nyPlats);
    }
  }
  const uppdatera = (index: number, nyckel: string, nytt: unknown) => onAndra(poster.map((post, i) => i === index ? { ...post, [nyckel]: nytt } : post));
  const laggTill = () => onAndra([...poster, falt.path[0] === "offices" ? { id: `kontor-${Date.now()}` } : {}]);
  return (
    <div className="space-y-4">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={slapp} accessibility={{ screenReaderInstructions: { draggable: "Tryck mellanslag för att lyfta boxen, piltangenter för att flytta och mellanslag för att släppa. Escape avbryter." }, announcements: {
        onDragStart: ({ active }) => `Lyfte box ${ordning.indexOf(String(active.id)) + 1}.`,
        onDragOver: ({ over }) => over ? `Position ${ordning.indexOf(String(over.id)) + 1} av ${ordning.length}.` : "Utanför listan.",
        onDragEnd: ({ over }) => over ? "Boxen släpptes." : "Flytten avbröts.",
        onDragCancel: () => "Flytten avbröts.",
      } }}>
      <SortableContext items={ordning} strategy={verticalListSortingStrategy}>
      {ordning.map((boxId) => {
        if (boxId === FAST_ID) {
          return fast ? (
            <SorterbarPost key={FAST_ID} id={FAST_ID} rubrik={fast.titel} not={fast.not} flyttbar={ordning.length > 1}>
              <div className="space-y-5">{fast.innehall}</div>
            </SorterbarPost>
          ) : null;
        }
        const index = ids.current.indexOf(boxId);
        const post = poster[index];
        if (!post) return null;
        return (
        <SorterbarPost key={boxId} id={boxId} rubrik={`${namn} ${index + 1}`} flyttbar={ordning.length > 1} onTaBort={() => setRadera(index)}>
          <div className="grid gap-4 md:grid-cols-2">
            {falt.falt.map((del) => {
              const id = `${falt.path.join("-")}-${index}-${del.nyckel}`;
              if (del.typ === "image") {
                return <div key={del.nyckel} className="min-w-0 md:col-span-2">
                  <FaltForm
                    falt={[{ nyckel: id, label: del.label, typ: "image" }]}
                    rad={{ id, [id]: post[del.nyckel] }}
                    onAndra={(_, nytt) => uppdatera(index, del.nyckel, nytt)}
                  />
                </div>;
              }
              return <div key={del.nyckel} className={del.typ === "textarea" ? "space-y-1.5 md:col-span-2" : "space-y-1.5"}>
                <Label htmlFor={id}>{del.label}</Label>
                {del.typ === "textarea" ? <Textarea id={id} required={del.krav} value={String(post[del.nyckel] ?? "")} onChange={(e) => uppdatera(index, del.nyckel, e.target.value)} className="rounded-xl" /> : <Input id={id} type={del.typ ?? "text"} required={del.krav} value={String(post[del.nyckel] ?? "")} onChange={(e) => uppdatera(index, del.nyckel, e.target.value)} className="rounded-xl" />}
                {del.typ === "textarea" ? <p className="text-xs text-muted-foreground">{LANKTIPS}</p> : null}
              </div>;
            })}
          </div>
        </SorterbarPost>
        );
      })}
      </SortableContext>
      </DndContext>
      <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={laggTill}><Plus className="size-4" aria-hidden /> Lägg till {falt.singular}</Button>
      <AlertDialog open={radera !== null} onOpenChange={(open) => { if (!open) setRadera(null); }}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader><AlertDialogTitle>Ta bort {falt.singular}?</AlertDialogTitle><AlertDialogDescription>Detta försvinner när du sparar ändringarna.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel className="rounded-full">Avbryt</AlertDialogCancel><AlertDialogAction className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => { if (radera !== null) { ids.current.splice(radera, 1); onAndra(poster.filter((_, i) => i !== radera)); if (fast && radera < plats) fast.onPlats(plats - 1); } setRadera(null); }}>Ta bort</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
