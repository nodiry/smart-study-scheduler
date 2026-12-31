import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { StatusGate } from "./components/StatusPage";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <StatusGate known={/^\/(index\.html)?$/}>
      <App />
    </StatusGate>
  </StrictMode>
);
