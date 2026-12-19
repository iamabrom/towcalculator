/**
 * Tow Calculator | towcalculator.app
 * Copyright (c) 2023-2026 Abrom Douglas III. All rights reserved.
 * Use requires a commercial license (see LICENSE).
 */

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);
