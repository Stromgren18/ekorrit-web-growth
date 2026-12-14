import { useRef, useState } from "react";
import { ExternalLink, FileText, Plus, Trash2, Upload, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { upladdaBild } from "@/lib/admin/image";
import { DOKUMENT_FILTYPER, laddaUppDokument } from "@/lib/admin/file";
import { listaFranText } from "@/lib/admin/stringList";
import { LANKTIPS } from "@/lib/admin/lanktips";
import { BeskarningsDialog } from "./Beskarning";
import type { Falt, Rad } from "./EntityFormTypes";

export type { Falt, Rad };

type Props = {
  falt: Falt[];
  rad: Rad;
  onAndra: (nyckel: string, varde: unknown) => void;
  faltFel?: Record<string, string>;
};

export function FaltForm({ falt, rad, onAndra, faltFel = {} }: Props) {
  return (
    <div className="space-y-5">
      {falt.map((f) => (
        <FaltRad
          key={f.nyckel}
          falt={f}
          varde={rad[f.nyckel]}
          onAndra={onAndra}
          felmeddelande={faltFel[f.nyckel] ?? null}
        />
      ))}
    </div>
  );
}

function FaltRad({
  falt,
  varde,
  onAndra,
  felmeddelande,
}: {
  falt: Falt;
  varde: unknown;
  onAndra: (nyckel: string, varde: unknown) => void;
  felmeddelande: string | null;
}) {
  const filRef = useRef<HTMLInputElement>(null);
  const [laddar, setLaddar] = useState(false);
  const [fel, setFel] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [attBeskara, setAttBeskara] = useState<File | null>(null);
  const [raderaAvsnitt, setRaderaAvsnitt] = useState<number | null>(null);
  const [bekraftaFilBorttagning, setBekraftaFilBorttagning] = useState(false);

  async function ladda(fil: File) {
    setLaddar(true);
    setFel(null);
    setInfo(null);
    const res = await upladdaBild(fil, falt.original === true);
    setLaddar(false);
    if (res.url) onAndra(falt.nyckel, res.url);
    if (res.info) setInfo(res.info);
    if (res.fel) setFel(res.fel);
  }

  async function laddaDokument(fil: File) {
    setLaddar(true);
    setFel(null);
    setInfo(null);
    const res = await laddaUppDokument(fil);
    setLaddar(false);
    if (res.url) onAndra(falt.nyckel, res.url);
    if (res.info) setInfo(res.info);
    if (res.fel) setFel(res.fel);
  }

  switch (falt.typ) {
    case "text":
      return (
        <div className="space-y-1.5">
          <Label htmlFor={falt.nyckel}>{falt.label}</Label>
          <Input
            id={falt.nyckel}
            value={String(varde ?? "")}
            required={falt.krav}
            aria-invalid={felmeddelande ? true : undefined}
            aria-describedby={felmeddelande ? `${falt.nyckel}-fel` : undefined}
            onChange={(e) => onAndra(falt.nyckel, e.target.value)}
            className="rounded-xl"
          />
          {felmeddelande ? (
            <p id={`${falt.nyckel}-fel`} role="alert" className="text-xs text-destructive">
              {felmeddelande}
            </p>
          ) : falt.hjalp ? (
            <p className="text-xs text-muted-foreground">{falt.hjalp}</p>
          ) : null}
        </div>
      );

    case "textarea":
      return (
        <div className="space-y-1.5">
          <Label htmlFor={falt.nyckel}>{falt.label}</Label>
          <Textarea
            id={falt.nyckel}
            value={String(varde ?? "")}
            required={falt.krav}
            aria-invalid={felmeddelande ? true : undefined}
            aria-describedby={felmeddelande ? `${falt.nyckel}-fel` : undefined}
            rows={falt.nyckel === "content" ? 10 : 4}
            onChange={(e) => onAndra(falt.nyckel, e.target.value)}
            className="rounded-xl"
          />
          {felmeddelande ? (
            <p id={`${falt.nyckel}-fel`} role="alert" className="text-xs text-destructive">
              {felmeddelande}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">{falt.hjalp ? `${falt.hjalp} ` : ""}{LANKTIPS}</p>
          )}
        </div>
      );

    case "date":
      return (
        <div className="space-y-1.5">
          <Label htmlFor={falt.nyckel}>{falt.label}</Label>
          <Input
            id={falt.nyckel}
            type="date"
            value={String(varde ?? "").slice(0, 10)}
            required={falt.krav}
            aria-invalid={felmeddelande ? true : undefined}
            aria-describedby={felmeddelande ? `${falt.nyckel}-fel` : undefined}
            onChange={(e) => onAndra(falt.nyckel, e.target.value)}
            className="rounded-xl"
          />
          {felmeddelande ? (
            <p id={`${falt.nyckel}-fel`} role="alert" className="text-xs text-destructive">
              {felmeddelande}
            </p>
          ) : null}
        </div>
      );

    case "number":
      return (
        <div className="space-y-1.5">
          <Label htmlFor={falt.nyckel}>{falt.label}</Label>
          <Input
            id={falt.nyckel}
            type="number"
            value={varde === null || varde === undefined || varde === "" ? "" : Number(varde)}
            onChange={(e) =>
              onAndra(falt.nyckel, e.target.value === "" ? null : Number(e.target.value))
            }
            className="rounded-xl"
          />
        </div>
      );

    case "boolean":
      return (
        <div className="flex items-center justify-between rounded-xl border border-border p-3">
          <Label htmlFor={falt.nyckel}>{falt.label}</Label>
          <Switch
            id={falt.nyckel}
            checked={Boolean(varde)}
            onCheckedChange={(v) => onAndra(falt.nyckel, v)}
          />
        </div>
      );

    case "select":
      return (
        <div className="space-y-1.5">
          <Label>{falt.label}</Label>
          <Select value={String(varde ?? "")} onValueChange={(v) => onAndra(falt.nyckel, v)}>
            <SelectTrigger className="w-full rounded-xl">
              <SelectValue placeholder="Välj…" />
            </SelectTrigger>
            <SelectContent>
              {(falt.alternativ ?? []).map((alt) => (
                <SelectItem key={alt} value={alt}>
                  {alt}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      );

    case "image":
      return (
        <div className="space-y-1.5">
          <Label>{falt.label}</Label>
          <div className="flex items-center gap-3">
            {varde ? (
              <img
                src={String(varde)}
                alt={falt.label}
                className="size-16 rounded-xl object-cover"
              />
            ) : null}
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full"
                disabled={laddar}
                onClick={() => filRef.current?.click()}
              >
                <Upload className="size-4" aria-hidden /> {laddar ? "Laddar upp…" : "Ladda upp bild"}
              </Button>
              {varde ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="rounded-full"
                  onClick={() => onAndra(falt.nyckel, null)}
                >
                  <X className="size-4" aria-hidden /> Ta bort
                </Button>
              ) : null}
            </div>
          </div>
          <input
            ref={filRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const fil = e.target.files?.[0];
              e.target.value = "";
              if (!fil) return;
              if (falt.original || fil.type === "image/svg+xml" || fil.type === "image/gif") {
                void ladda(fil);
              } else setAttBeskara(fil);
            }}
          />
          <BeskarningsDialog
            fil={attBeskara}
            startFormat={
              /porträtt/i.test(falt.label) ? 4 / 5 : /logo|logga/i.test(falt.label) ? 0 : 16 / 9
            }
            onAvbryt={() => setAttBeskara(null)}
            onKlar={(f) => {
              setAttBeskara(null);
              void ladda(f);
            }}
          />
          <Input
            value={String(varde ?? "")}
            placeholder="…eller klistra in en bild-URL"
            onChange={(e) => onAndra(falt.nyckel, e.target.value)}
            className="rounded-xl text-xs"
          />
          {info ? <p className="text-xs font-medium text-primary">✓ {info}</p> : null}
          {fel ? <p className="text-xs text-destructive">{fel}</p> : null}
          {falt.hjalp ? <p className="text-xs text-muted-foreground">{falt.hjalp}</p> : null}
          <p className="text-xs text-muted-foreground">
            {falt.original
              ? "Originalfilen laddas upp i full storlek utan beskärning eller komprimering."
              : "Stora bilder krymps automatiskt till max 3840 px. Webbanpassade foton sparas orörda."}
          </p>
        </div>
      );

    case "file": {
      const dokumentUrl = String(varde ?? "");
      const harDokument = dokumentUrl !== "" && dokumentUrl !== "#";

      return (
        <div className="space-y-3">
          <Label htmlFor={falt.nyckel}>{falt.label}</Label>
          <div className="rounded-2xl border border-border bg-secondary/30 p-4">
            {harDokument ? (
              <a
                href={dokumentUrl}
                target="_blank"
                rel="noreferrer"
                className="mb-3 flex items-center gap-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                <FileText className="size-4 shrink-0" aria-hidden />
                Öppna aktuellt dokument
                <ExternalLink className="size-3.5 shrink-0" aria-hidden />
              </a>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full"
                disabled={laddar}
                onClick={() => filRef.current?.click()}
              >
                <Upload className="size-4" aria-hidden />
                {laddar ? "Laddar upp…" : harDokument ? "Byt dokument" : "Ladda upp dokument"}
              </Button>
              {harDokument ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="rounded-full"
                  disabled={laddar}
                  onClick={() => setBekraftaFilBorttagning(true)}
                >
                  <X className="size-4" aria-hidden /> Ta bort
                </Button>
              ) : null}
            </div>
            <input
              ref={filRef}
              type="file"
              accept={DOKUMENT_FILTYPER}
              className="hidden"
              onChange={(e) => {
                const fil = e.target.files?.[0];
                e.target.value = "";
                if (fil) void laddaDokument(fil);
              }}
            />
          </div>
          <Input
            id={falt.nyckel}
            value={dokumentUrl}
            required={falt.krav}
            aria-invalid={felmeddelande || fel ? true : undefined}
            aria-describedby={felmeddelande ? `${falt.nyckel}-fel` : undefined}
            placeholder="…eller klistra in en dokument-URL"
            onChange={(e) => {
              setFel(null);
              setInfo(null);
              onAndra(falt.nyckel, e.target.value);
            }}
            className="rounded-xl text-xs"
          />
          {info ? <p role="status" className="text-xs font-medium text-primary">✓ {info}</p> : null}
          {felmeddelande ? (
            <p id={`${falt.nyckel}-fel`} role="alert" className="text-xs text-destructive">
              {felmeddelande}
            </p>
          ) : null}
          {fel ? <p role="alert" className="text-xs text-destructive">{fel}</p> : null}
          {falt.hjalp ? <p className="text-xs text-muted-foreground">{falt.hjalp}</p> : null}
          <p className="text-xs text-muted-foreground">
            PDF, Word, Excel, PowerPoint, OpenDocument, CSV, text och zip stöds.
          </p>
          <AlertDialog open={bekraftaFilBorttagning} onOpenChange={setBekraftaFilBorttagning}>
            <AlertDialogContent className="rounded-2xl">
              <AlertDialogHeader>
                <AlertDialogTitle>Ta bort dokumentet från posten?</AlertDialogTitle>
                <AlertDialogDescription>
                  Dokumentlänken tas bort från formuläret. Ändringen publiceras först när du sparar posten.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="rounded-full">Avbryt</AlertDialogCancel>
                <AlertDialogAction
                  className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  onClick={() => {
                    setInfo(null);
                    setFel(null);
                    onAndra(falt.nyckel, "");
                  }}
                >
                  Ta bort
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      );
    }

    case "stringList":
      return (
        <div className="space-y-1.5">
          <Label htmlFor={falt.nyckel}>{falt.label}</Label>
          <Textarea
            id={falt.nyckel}
            rows={5}
            value={Array.isArray(varde) ? (varde as string[]).join("\n") : String(varde ?? "")}
            onChange={(e) => onAndra(falt.nyckel, listaFranText(e.target.value))}
            onBlur={(e) =>
              onAndra(falt.nyckel, listaFranText(e.target.value).filter((r) => r.trim() !== ""))
            }
            className="rounded-xl"
          />
          {falt.hjalp ? <p className="text-xs text-muted-foreground">{falt.hjalp}</p> : null}
        </div>
      );

    case "repeat": {
      const poster = Array.isArray(varde) ? (varde as Record<string, unknown>[]) : [];
      return (
        <div className="space-y-3">
          <Label>{falt.label}</Label>
          {poster.map((post, i) => (
            <div key={i} className="rounded-xl border border-border p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground">Avsnitt {i + 1}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="rounded-full text-destructive"
                  onClick={() => setRaderaAvsnitt(i)}
                >
                  <Trash2 className="size-4" aria-hidden /> Ta bort
                </Button>
              </div>
              {(falt.delFalt ?? []).map((df) => (
                <div key={df.nyckel} className="mt-2 space-y-1.5">
                  <Label>{df.label}</Label>
                  {df.typ === "textarea" ? (
                    <Textarea
                      value={String(post[df.nyckel] ?? "")}
                      rows={3}
                      onChange={(e) => {
                        const kopia = [...poster];
                        kopia[i] = { ...kopia[i], [df.nyckel]: e.target.value };
                        onAndra(falt.nyckel, kopia);
                      }}
                      className="rounded-xl"
                    />
                  ) : (
                    <Input
                      value={String(post[df.nyckel] ?? "")}
                      onChange={(e) => {
                        const kopia = [...poster];
                        kopia[i] = { ...kopia[i], [df.nyckel]: e.target.value };
                        onAndra(falt.nyckel, kopia);
                      }}
                      className="rounded-xl"
                    />
                  )}
                </div>
              ))}
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={() => onAndra(falt.nyckel, [...poster, {}])}
          >
            <Plus className="size-4" aria-hidden /> Nytt avsnitt
          </Button>
          <AlertDialog
            open={raderaAvsnitt !== null}
            onOpenChange={(oppet) => {
              if (!oppet) setRaderaAvsnitt(null);
            }}
          >
            <AlertDialogContent className="rounded-2xl">
              <AlertDialogHeader>
                <AlertDialogTitle>Ta bort avsnitt {raderaAvsnitt !== null ? raderaAvsnitt + 1 : ""}?</AlertDialogTitle>
                <AlertDialogDescription>
                  Avsnittet tas bort från formuläret. Innehållet försvinner när du sparar ändringarna.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="rounded-full">Avbryt</AlertDialogCancel>
                <AlertDialogAction
                  className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  onClick={() => {
                    if (raderaAvsnitt !== null) {
                      const kopia = [...poster];
                      kopia.splice(raderaAvsnitt, 1);
                      onAndra(falt.nyckel, kopia);
                    }
                    setRaderaAvsnitt(null);
                  }}
                >
                  Ta bort
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      );
    }
  }
}
