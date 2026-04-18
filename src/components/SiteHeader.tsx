import { NavLink, Link } from "react-router-dom";
import { useAuth } from "@/contexts/auth-context";
import { useTheme } from "@/contexts/theme-context";

const linkBase =
  "flex h-full items-center justify-center px-5 font-mono text-[11px] uppercase tracking-[0.26em] text-muted hover-fg border-l border-ui";

function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

export function SiteHeader() {
  const { user, loading, firebaseConfigured, signOutUser } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-20 border-b border-ui bg-panel">
      <div className="mx-auto grid max-w-6xl grid-cols-12">
        <div className="col-span-12 flex items-stretch border-x border-ui">
          <Link
            to="/"
            className="flex items-center gap-3 border-r border-ui px-5 py-4 font-display text-[13px] uppercase tracking-[0.35em]"
          >
            <span className="text-fg">Pro</span>
            <span className="text-orange-700 dark:text-signal">Lounge</span>
          </Link>
          <nav className="flex flex-1 items-stretch">
            <NavLink to="/play" className={({ isActive }) => `${linkBase} ${isActive ? "text-fg" : ""}`}>
              Portal
            </NavLink>
            <NavLink
              to="/pro/dashboard"
              className={({ isActive }) => `${linkBase} ${isActive ? "text-fg" : ""}`}
            >
              Pro desk
            </NavLink>
            <a className={linkBase} href="https://discord.com/" rel="noreferrer" target="_blank">
              Discord
            </a>
          </nav>
          <div className="ml-auto flex items-stretch">
            <button
              type="button"
              onClick={() => toggleTheme()}
              className="flex items-center justify-center gap-2 border-l border-ui px-4 font-mono text-[11px] uppercase tracking-[0.22em] text-muted hover-fg"
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {theme === "dark" ? <SunIcon /> : <MoonIcon />}
              <span className="hidden sm:inline">{theme === "dark" ? "Light" : "Dark"}</span>
            </button>
            {firebaseConfigured && loading ? (
              <div className="flex items-center border-l border-ui px-5 font-mono text-[11px] text-muted">Auth…</div>
            ) : null}
            {firebaseConfigured && !loading && user ? (
              <button
                type="button"
                className="border-l border-ui px-5 font-mono text-[11px] uppercase tracking-[0.22em] text-muted hover-fg"
                onClick={() => void signOutUser()}
              >
                Sign out
              </button>
            ) : null}
            {firebaseConfigured && !loading && !user ? (
              <Link
                to="/login"
                className="flex items-center border-l border-ui px-5 font-mono text-[11px] uppercase tracking-[0.22em] text-muted hover-fg"
              >
                Sign in
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
