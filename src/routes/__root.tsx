import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  useHydrated,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { CookieBanner, oppnaCookieinstallningar } from "@/components/site/CookieBanner";
import { siteQuery } from "@/lib/content/site";
import consentDefaults from "../lib/consent-defaults.js?raw";
import { lasPublikConfig } from "@/integrations/supabase/client";
import {
  arForhandsvisningAktiv,
  prenumereraPaUtkast,
  stangForhandsvisning,
} from "@/lib/admin/preview";


function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
        <button
          type="button"
          onClick={oppnaCookieinstallningar}
          className="mt-6 text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          Cookie-inställningar
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // Sidhuvud och sidfot läser företagsuppgifterna på varje sida – hämta dem
  // här så att ingen sida visas utan dem först.
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(siteQuery());
  },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Ekorrit AB – Personlig redovisningsbyrå i Jämtland" },
      {
        name: "description",
        content:
          "Privatägd redovisningsbyrå med personlig kontakt, fem auktoriserade konsulter och kunder i hela Sverige.",
      },
      { property: "og:site_name", content: "Ekorrit AB" },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "sv_SE" },
      { name: "twitter:card", content: "summary_large_image" },
    ],

    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "apple-touch-icon", type: "image/png", href: "/apple-touch-icon.png" },
    ],
    // Måste ligga först: sätter samtyckets standardläge innan något annat skript körs.
    scripts: [{ children: consentDefaults }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="sv">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600&display=swap"
        />
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `window.__SUPA__=${JSON.stringify(lasPublikConfig()).replace(/</g, "\\u003c")};`,
          }}
        />
        <HeadContent />
      </head>
      <body>
        <CookieBanner />
        <div id="sajt-rot">{children}</div>
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  // Adminpanelen har egen ram – sajmensy och sidfot visas bara på de publika sidorna.
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const hydrerad = useHydrated();
  const iAdmin = pathname.startsWith("/admin");
  const forhandsvisning = hydrerad && !iAdmin && arForhandsvisningAktiv();

  // En öppen förhandsgranskning i annan flik följer administratörens ändringar.
  // En kort paus gör att sidan inte laddas om vid varje tangenttryckning.
  useEffect(() => {
    if (!forhandsvisning) return;
    let timer: number | undefined;
    const avprenumerera = prenumereraPaUtkast(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => window.location.reload(), 600);
    });
    return () => {
      window.clearTimeout(timer);
      avprenumerera();
    };
  }, [forhandsvisning]);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex min-h-screen flex-col">
        {forhandsvisning && (
          <div className="sticky top-0 z-50 flex items-center justify-center gap-3 bg-amber-100 px-4 py-2 text-center text-xs font-medium text-amber-900">
            <span>Förhandsgranskning – ändringarna är inte sparade ännu och syns bara för dig.</span>
            <button
              type="button"
              className="rounded-full border border-amber-300 px-2.5 py-0.5 hover:bg-amber-200"
              onClick={() => {
                stangForhandsvisning();
                window.location.href = window.location.pathname;
              }}
            >
              Avsluta
            </button>
          </div>
        )}
        {!iAdmin && <Header />}
        <main className="flex-1">
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <Outlet />
        </main>
        {!iAdmin && <Footer />}
      </div>
    </QueryClientProvider>
  );
}

