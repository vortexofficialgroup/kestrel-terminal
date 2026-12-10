import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { KestrelLogo } from "@/components/terminal/kestrel-mark";
import { Toaster } from "@/components/ui/sonner";
import { AppHeader } from "@/components/terminal/app-header";
import { CommandPalette } from "@/components/terminal/command-palette";
import { DealDeskDock } from "@/components/terminal/deal-desk";
import { TerminalProvider } from "@/components/terminal/terminal-context";
import { reportLovableError } from "../lib/lovable-error-reporting";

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
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Each content route, / included, sets its own head(). Never add og:image or twitter:image here.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Kestrel Terminal — IS Audit, IT Governance & Cyber Risk Intelligence" },
      {
        name: "description",
        content:
          "Commercial IS pre-audit intelligence for B2B SaaS, financial technology, telecom and cloud companies.",
      },
      { name: "author", content: "Kestrel Terminal" },
      {
        property: "og:title",
        content: "Kestrel Terminal — IS Audit, IT Governance & Cyber Risk Intelligence",
      },
      {
        property: "og:description",
        content:
          "Pre-deployment risk reviews, source-linked findings and concise audit briefs for commercial technology teams.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <>
      <QueryClientProvider client={queryClient}>
        <TerminalProvider>
          <div className="relative flex min-h-screen flex-col">
            <AppHeader />
            <main className="flex-1">
              {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
              <Outlet />
            </main>
            <footer className="border-t border-border bg-secondary/50 no-print">
              <div className="mx-auto max-w-[1200px] px-5 pb-24 pt-10 md:pb-8 md:pt-12 lg:px-8">
                <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-[1.4fr_1fr_1fr] md:gap-10">
                  <div className="col-span-2 md:col-span-1">
                    <KestrelLogo />
                    <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-muted-foreground">
                      Pre-audit research for IT auditors. A Vortex product.
                    </p>
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold">Product</div>
                    <ul className="mt-3 space-y-2 text-[14px] text-muted-foreground">
                      <li><Link to="/" className="hover:text-foreground">Overview</Link></li>
                      <li><Link to="/sandbox" className="hover:text-foreground">Audit Sandbox</Link></li>
                      <li><Link to="/roi-model" className="hover:text-foreground">Impact Model</Link></li>
                    </ul>
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold">Legal</div>
                    <ul className="mt-3 space-y-2 text-[14px] text-muted-foreground">
                      <li><Link to="/terms" className="hover:text-foreground">Terms and conditions</Link></li>
                    </ul>
                  </div>
                </div>
                <div className="mt-8 flex flex-col gap-2 border-t border-border pt-6 md:mt-10 text-[12px] text-muted-foreground md:flex-row md:justify-between">
                  <span>© 2026 Vortex. All rights reserved.</span>
                  <span>Sample companies are fictional. Check generated findings before relying on them.</span>
                </div>
              </div>
            </footer>
          </div>
          <CommandPalette />
          <DealDeskDock />
          <Toaster />
        </TerminalProvider>
      </QueryClientProvider>
    </>
  );
}
