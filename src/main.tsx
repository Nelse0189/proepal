import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App";
import { RootErrorBoundary } from "@/components/RootErrorBoundary";
import { AuthProvider } from "./contexts/AuthProvider";
import { ThemeProvider } from "./contexts/ThemeProvider";

function showBootDiagnostic(message: string): void {
  const el = document.getElementById("boot-diagnostics");
  if (!el) return;
  el.style.display = "block";
  el.textContent += (el.textContent ? "\n\n" : "") + message;
}

const container = document.getElementById("root");
if (!container) {
  showBootDiagnostic("Missing #root in index.html — React cannot start.");
} else {
  try {
    createRoot(container).render(
      <StrictMode>
        <RootErrorBoundary>
          <BrowserRouter>
            <ThemeProvider>
              <AuthProvider>
                <App />
              </AuthProvider>
            </ThemeProvider>
          </BrowserRouter>
        </RootErrorBoundary>
      </StrictMode>,
    );
  } catch (e) {
    showBootDiagnostic("createRoot failed: " + (e instanceof Error ? e.message : String(e)));
    throw e;
  }
}
