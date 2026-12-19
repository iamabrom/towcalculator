/**
 * Tow Calculator | towcalculator.app
 * Copyright (c) 2025 Abrom Douglas III
 * Licensed under the MIT License (see LICENSE file for details).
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
