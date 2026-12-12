import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./global.css";
import { App } from "@adapters/ui/App";
import { composerDependances } from "./composition";

const racine = document.getElementById("racine");
if (racine) {
  createRoot(racine).render(
    <StrictMode>
      <App dependances={composerDependances()} />
    </StrictMode>,
  );
}
