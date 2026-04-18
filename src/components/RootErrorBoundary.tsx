import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };

type State = { error: Error | null };

export class RootErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(error, info.componentStack);
  }

  render(): ReactNode {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-stone-100 px-6 py-16 font-serif text-stone-900 dark:bg-ink dark:text-parchment">
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-stone-500">Something went wrong</p>
          <h1 className="mt-3 font-display text-2xl tracking-[0.08em]">The app hit an unexpected error</h1>
          <pre className="mt-6 max-w-3xl overflow-x-auto border border-stone-300 bg-white p-4 font-mono text-xs dark:border-parchment/30 dark:bg-stone-900">
            {this.state.error.message}
          </pre>
          <button
            type="button"
            className="mt-8 border border-stone-400 px-5 py-2 font-mono text-[11px] uppercase tracking-[0.22em] hover:bg-stone-200 dark:border-parchment/40 dark:hover:bg-parchment/10"
            onClick={() => window.location.reload()}
          >
            Reload page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
