/**
 * Dokumentuppladdning till den publika Supabase Storage-bucketen `media`.
 * Utan Supabase-koppling blir filen en data-URL i demolägets minne.
 */
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";

export const DOKUMENT_FILTYPER =
  ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.odt,.ods,.csv,.txt,.zip";

const INNEHALLSTYPER: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  odt: "application/vnd.oasis.opendocument.text",
  ods: "application/vnd.oasis.opendocument.spreadsheet",
  csv: "text/csv",
  txt: "text/plain",
  zip: "application/zip",
};

function filtillagg(filnamn: string): string {
  const delar = filnamn.toLowerCase().split(".");
  const tillagg = delar.length > 1 ? delar.pop() ?? "" : "";
  return /^[a-z0-9]{1,10}$/.test(tillagg) ? tillagg : "bin";
}

function begripligtFel(meddelande: string): string {
  if (/row-level security|permission denied|unauthorized/i.test(meddelande)) {
    return "Kontot saknar behörighet att ladda upp dokument. Logga ut och logga in igen med admin-kontot.";
  }
  if (/jwt expired|invalid jwt/i.test(meddelande)) {
    return "Inloggningen har gått ut. Logga in igen och försök på nytt.";
  }
  if (/mime type|not allowed/i.test(meddelande)) {
    return "Filtypen tillåts inte i mediebiblioteket. Välj en PDF-, Word- eller Excel-fil.";
  }
  if (/maximum allowed size|payload too large|file size/i.test(meddelande)) {
    return "Filen är för stor för mediebiblioteket. Välj en mindre fil.";
  }
  return meddelande;
}

export async function laddaUppDokument(
  fil: File,
): Promise<{ url?: string; fel?: string; info?: string }> {
  if (fil.size === 0) return { fel: "Filen är tom. Välj ett dokument som innehåller data." };

  if (isSupabaseConfigured && supabase) {
    const tillagg = filtillagg(fil.name);
    const uniktNamn = globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
    const sokvag = `dokument/${Date.now()}-${uniktNamn}.${tillagg}`;

    try {
      const { error } = await supabase.storage.from("media").upload(sokvag, fil, {
        cacheControl: "31536000",
        contentType: fil.type || INNEHALLSTYPER[tillagg] || "application/octet-stream",
        upsert: false,
      });
      if (error) return { fel: begripligtFel(error.message) };

      const { data } = supabase.storage.from("media").getPublicUrl(sokvag);
      return { url: data.publicUrl, info: `${fil.name} har laddats upp. Spara posten för att publicera dokumentet.` };
    } catch (error) {
      return {
        fel: begripligtFel(error instanceof Error ? error.message : "Dokumentet kunde inte laddas upp."),
      };
    }
  }

  return new Promise((resolve) => {
    const lasare = new FileReader();
    lasare.onload = () =>
      resolve({
        url: String(lasare.result),
        info: `${fil.name} är klar i demoläget. Spara posten för att använda dokumentet under sessionen.`,
      });
    lasare.onerror = () => resolve({ fel: "Kunde inte läsa den valda filen." });
    lasare.readAsDataURL(fil);
  });
}
