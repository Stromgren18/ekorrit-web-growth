import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/site/Logo";
import { arAdmin, loggaIn } from "@/lib/admin/auth";
import { isSupabaseConfigured } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin/login")({
  ssr: false,
  head: () => {
    const title = "Logga in – Admin | Ekorrit AB";
    const description = "Skyddad inloggning till Ekorrit AB:s innehållsadministration.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary" },
        { name: "robots", content: "noindex" },
      ],
    };
  },
  beforeLoad: async () => {
    if (await arAdmin()) {
      throw redirect({ to: "/admin" });
    }
  },
  component: AdminLogin,
});

function AdminLogin() {
  const navigate = useNavigate();
  const [epost, setEpost] = useState("");
  const [losenord, setLosenord] = useState("");
  const [fel, setFel] = useState<string | null>(null);
  const [kontrollerar, setKontrollerar] = useState(false);

  async function hanteraInloggning(e: React.FormEvent) {
    e.preventDefault();
    setFel(null);
    setKontrollerar(true);
    const res = await loggaIn(epost, losenord);
    setKontrollerar(false);
    if (res.ok) {
      await navigate({ to: "/admin", replace: true });
    } else {
      setFel(res.fel ?? "Inloggningen misslyckades.");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-8 shadow-sm">
        <Logo />
        <h1 className="mt-6 font-display text-xl">Logga in</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Endast konton med adminbehörighet kan öppna administrationen.
        </p>

        {!isSupabaseConfigured ? (
          <p className="mt-4 rounded-xl bg-destructive/10 p-3 text-sm text-destructive" role="alert">
            Databasen är inte kopplad, så inloggning kan inte användas.
          </p>
        ) : null}

        <form className="mt-5 space-y-4" onSubmit={hanteraInloggning}>
          <div className="space-y-1.5">
            <Label htmlFor="epost">E-post</Label>
            <Input
              id="epost"
              type="email"
              autoComplete="email"
              required
              value={epost}
              onChange={(e) => setEpost(e.target.value)}
              className="rounded-xl"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="losenord">Lösenord</Label>
            <Input
              id="losenord"
              type="password"
              autoComplete="current-password"
              required
              value={losenord}
              onChange={(e) => setLosenord(e.target.value)}
              className="rounded-xl"
            />
          </div>
          {fel ? <p className="text-sm text-destructive" role="alert">{fel}</p> : null}
          <Button
            type="submit"
            className="w-full rounded-full"
            disabled={kontrollerar || !isSupabaseConfigured}
          >
            {kontrollerar ? "Kontrollerar…" : "Logga in"}
          </Button>
        </form>

        <a href="/" className="mt-6 block text-center text-sm text-muted-foreground hover:underline">
          Tillbaka till sajten
        </a>
      </div>
    </div>
  );
}
