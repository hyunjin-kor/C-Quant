import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { CommandPaletteProvider } from "./lib/commandPalette";
import { getBridge } from "./lib/desktopBridge";
import { LiveDataProvider } from "./lib/liveData";
import { ThemeProvider } from "./lib/theme";
import { ToastProvider } from "./lib/toast";
import { WorkspaceProvider } from "./lib/workspace";
import "./styles.css";
import "./styles.charts.css";
import "./styles.overlays.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* The window opens for its error page too. */}
    <ErrorBoundary onError={() => void getBridge()?.notifyRendererReady()}>
      <ThemeProvider>
        <ToastProvider>
          <WorkspaceProvider>
            <LiveDataProvider>
              <CommandPaletteProvider>
                <App />
              </CommandPaletteProvider>
            </LiveDataProvider>
          </WorkspaceProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  </StrictMode>
);
