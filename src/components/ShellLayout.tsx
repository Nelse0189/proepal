import { Link, Outlet } from "react-router-dom";
import { OverwatchEtching } from "@/components/OverwatchEtching";
import { SiteHeader } from "@/components/SiteHeader";

export function ShellLayout() {
  return (
    <div className="noise relative min-h-full bg-stone-100 text-stone-900 dark:bg-ink dark:text-parchment">
      <div className="atmosphere-stack" aria-hidden>
        <div className="atmosphere-sky" />
        <div className="atmosphere-aurora" />
        <div className="atmosphere-ow-sweep" />
        <OverwatchEtching />
        <div className="atmosphere-mist" />
        <div className="atmosphere-rays" />
        <div className="atmosphere-grain" />
        <div className="atmosphere-vignette" />
      </div>
      <div className="relative z-10 flex min-h-full flex-col">
        <SiteHeader />
        <main className="flex-1 border-t border-ui">
          <div className="mx-auto grid max-w-6xl grid-cols-12">
            <div className="col-span-12 border-x border-ui bg-panel shadow-sm dark:shadow-none">
              <Outlet />
            </div>
          </div>
        </main>
        <footer className="border-t border-ui bg-panel">
          <div className="mx-auto grid max-w-6xl grid-cols-12">
            <div className="col-span-12 flex flex-wrap items-center justify-between gap-3 border-x border-ui px-4 py-4 font-mono text-[10px] uppercase tracking-[0.18em] text-muted sm:px-5 sm:text-[11px] sm:tracking-[0.22em]">
              <span>© {new Date().getFullYear()} Pro Lounge. All rights reserved.</span>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <Link className="text-fg hover-accent" to="/terms">
                  Terms
                </Link>
                <Link className="text-fg hover-accent" to="/refunds">
                  Refunds
                </Link>
                <Link className="text-fg hover-accent" to="/play">
                  Book a session
                </Link>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
