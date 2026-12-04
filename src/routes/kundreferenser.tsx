import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { VISA_KUNDREFERENSER } from "@/content/site";

export const Route = createFileRoute("/kundreferenser")({
  // Dolda publikt tills vidare; admins förhandsvisning (?forhandsvisning=1) fungerar fortfarande.
  beforeLoad: ({ location }) => {
    const sok = location.search as Record<string, unknown>;
    if (!VISA_KUNDREFERENSER && !sok["forhandsvisning"]) throw notFound();
  },
  component: () => <Outlet />,
});
