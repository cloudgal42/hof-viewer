import { lazy, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../css/App.scss";
import "../css/index.scss";
import App from "./App.tsx";
import { BrowserRouter, Route, Routes } from "react-router";
import { GroupOverrideSettingsProvider } from "./providers/GroupOverrideSettingsProvider.tsx";
import { HelmetProvider } from "@dr.pogodin/react-helmet";
import { CrashFallback } from "../components/errorscreen/CrashFallback/CrashFallback.tsx";
import { ErrorBoundary } from "react-error-boundary";
import { ThemeContextProvider } from "./providers/ThemeContextProvider.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RandomScreenshotGcProvider } from "./providers/RandomScreenshotGcProvider.tsx";

const Home = lazy(() => import("./pages/Home/Home.tsx"));
const ScreenshotDetails = lazy(() =>
  import("./pages/ScreenshotDetails/ScreenshotDetails.tsx")
);
const Creators = lazy(() => import("./pages/Creators/Creators.tsx"));
const RandomScreenshot = lazy(() =>
  import("./pages/RandomScreenshots/RandomScreenshots.tsx")
);
const Settings = lazy(() => import("./pages/Settings/Settings.tsx"));
const About = lazy(() => import("./pages/About/About.tsx"));

const queryClient = new QueryClient();

declare global {
  interface Window {
    __TANSTACK_QUERY_CLIENT__: import("@tanstack/query-core").QueryClient;
  }
}

if (import.meta.env.DEV) {
  window.__TANSTACK_QUERY_CLIENT__ = queryClient;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary
      fallbackRender={({ error }) => {
        const err = error as Error;
        return <CrashFallback err={err} />;
      }}
    >
      <HelmetProvider>
        <QueryClientProvider client={queryClient}>
          <GroupOverrideSettingsProvider>
            <ThemeContextProvider>
              <BrowserRouter>
                <RandomScreenshotGcProvider>
                  <Routes>
                    <Route path="/" element={<App />}>
                      <Route index element={<Home />} />
                      <Route
                        path="city/:city"
                        element={<ScreenshotDetails />}
                      />
                      <Route path="creators" element={<Creators />} />
                      <Route path="random" element={<RandomScreenshot />} />
                      <Route path="settings" element={<Settings />} />
                      <Route path="about" element={<About />} />
                    </Route>
                  </Routes>
                </RandomScreenshotGcProvider>
              </BrowserRouter>
            </ThemeContextProvider>
          </GroupOverrideSettingsProvider>
        </QueryClientProvider>
      </HelmetProvider>
    </ErrorBoundary>
  </StrictMode>,
);
