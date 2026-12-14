import { useRouter } from "@tanstack/react-router";
import type { MouseEvent } from "react";

import { delaTextMedLankar } from "@/lib/content/lankar";

const LANKSTIL = "font-medium underline decoration-1 underline-offset-4 break-words transition-colors";

/**
 * Visar redaktionell text där [Länktext](adress) och rena webbadresser blir klickbara.
 * ton="arv" behåller omgivande textfärg, för text på mörk bakgrund.
 */
export function TextMedLankar({ text, ton = "primar" }: { text: unknown; ton?: "primar" | "arv" }) {
  const router = useRouter();
  const delar = delaTextMedLankar(text);
  const stil = `${LANKSTIL} ${ton === "arv" ? "hover:opacity-80" : "text-primary hover:text-foreground"}`;

  const oppnaIntern = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    void router.navigate({ href });
  };

  return (
    <>
      {delar.map((del, i) => {
        if (del.typ === "text") return <span key={i}>{del.text}</span>;
        if (!del.extern) {
          return (
            <a key={i} href={del.href} className={stil} onClick={(e) => oppnaIntern(e, del.href)}>
              {del.text}
            </a>
          );
        }
        return (
          <a
            key={i}
            href={del.href}
            className={stil}
            {...(del.nyFlik ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {del.text}
          </a>
        );
      })}
    </>
  );
}
