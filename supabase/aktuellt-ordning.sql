-- Kör en gång i SQL Editor i ditt befintliga Supabase-projekt.
-- Befintliga artiklar och datum ändras inte. Utan manuell position
-- visas artiklarna fortfarande med senaste publiceringsdatum först.
alter table public.aktuellt add column if not exists sort_order integer;
notify pgrst, 'reload schema';