import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { FournisseurApp } from "./contexte.jsx";
import "./styles.css";

createRoot(document.getElementById("racine")).render(
  <StrictMode>
    <BrowserRouter>
      <FournisseurApp>
        <App />
      </FournisseurApp>
    </BrowserRouter>
  </StrictMode>,
);
