import { queryOptions } from "@tanstack/react-query";
import type { Artikel } from "@/content/aktuellt";
import { demoStore } from "@/lib/demoStore";
import { appliceraUtkast } from "@/lib/admin/preview";
import { hamtaTabell } from "./backend";
import { sorteraArtikelRader } from "./aktuelltOrder";

/**
 * Dubbelmode: Supabase-tabellen `aktuellt` om kopplad, annars demoläget.
 * Byt endast här när datakällan ändras.
 */
export const sorteraAktuellt = (lista: Artikel[]) => sorteraArtikelRader(lista);

export const aktuelltQuery = () =>
  queryOptions({
    queryKey: ["aktuellt"],
    placeholderData: sorteraAktuellt(demoStore.aktuellt),
    queryFn: async () =>
      sorteraAktuellt(
        await hamtaTabell<Artikel>("aktuellt", demoStore.aktuellt, "published_at"),
      ),
    select: (data) => sorteraAktuellt(appliceraUtkast("aktuellt", data)),
  });
