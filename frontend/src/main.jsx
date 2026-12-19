import { API_BASE } from "./config";
import { installMockApi } from "./mockApi";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

if (import.meta.env.VITE_DEMO === "true") {
  installMockApi(API_BASE);
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);