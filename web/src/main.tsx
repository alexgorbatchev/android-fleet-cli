import { createRoot } from "react-dom/client";
import { DensityProvider, ThemeProvider } from "@alexgorbatchev/shadcn";
import { FleetApp } from "./components/FleetApp";
import { createFleetApi } from "./lib/createFleetApi";
import { createLiveStore } from "./lib/createLiveStore";
import { readLink } from "./lib/readLink";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("The page has no application root");
const api = createFleetApi((url, init) => fetch(url, init));
const { code, address } = readLink(location.href);
if (code) history.replaceState(null, "", address);
createRoot(root).render(
  <ThemeProvider defaultTheme="system" storageKey="android-fleet.theme">
    <DensityProvider density="comfortable" touchOnMobile>
      <FleetApp api={api} store={createLiveStore(api.loadFleet, document)} code={code} />
    </DensityProvider>
  </ThemeProvider>,
);
