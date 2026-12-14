import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { bytLosenord } from "@/lib/admin/password";

export function BytLosenord({ onStang }: { onStang: () => void }) {
  const [nuvarande, setNuvarande] = useState("");
  const [nytt, setNytt] = useState("");
  const [upprepat, setUpprepat] = useState("");
  const [sparar, setSparar] = useState(false);
  const [fel, setFel] = useState<string | null>(null);

  async function spara(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sparar) return;
    setFel(null);
    setSparar(true);
    const resultat = await bytLosenord(supabase?.auth ?? null, nuvarande, nytt, upprepat);
    setSparar(false);
    if (!resultat.ok) {
      setFel(resultat.fel ?? "Lösenordet kunde inte ändras.");
      return;
    }
    setNuvarande("");
    setNytt("");
    setUpprepat("");
    toast.success("Ditt lösenord har ändrats.");
    onStang();
  }

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !sparar) onStang(); }}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Byt lösenord</DialogTitle>
          <DialogDescription>Ändra lösenordet för kontot du är inloggad med. Välj ett nytt lösenord med minst 8 tecken.</DialogDescription>
        </DialogHeader>
        <form onSubmit={spara} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="nuvarande-losenord">Nuvarande lösenord</Label>
            <Input id="nuvarande-losenord" type="password" autoComplete="current-password" required disabled={sparar} value={nuvarande} onChange={(e) => setNuvarande(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="nytt-losenord">Nytt lösenord</Label>
            <Input id="nytt-losenord" type="password" autoComplete="new-password" minLength={8} required disabled={sparar} value={nytt} onChange={(e) => setNytt(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="upprepa-losenord">Upprepa nytt lösenord</Label>
            <Input id="upprepa-losenord" type="password" autoComplete="new-password" minLength={8} required disabled={sparar} value={upprepat} onChange={(e) => setUpprepat(e.target.value)} />
          </div>
          {fel ? <p role="alert" className="text-sm text-destructive">{fel}</p> : null}
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" disabled={sparar} onClick={onStang}>Avbryt</Button>
            <Button type="submit" disabled={sparar}>{sparar ? "Sparar…" : "Spara lösenord"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}