import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Cadre from "./composants/Cadre.jsx";
import { useApp } from "./contexte.jsx";
import Accueil from "./pages/Accueil.jsx";
import Activites from "./pages/Activites.jsx";
import Calendrier from "./pages/Calendrier.jsx";
import Campagnes from "./pages/Campagnes.jsx";
import { Attente, Connexion } from "./pages/Connexion.jsx";
import Equipe from "./pages/Equipe.jsx";
import Impact from "./pages/Impact.jsx";
import Photos from "./pages/Photos.jsx";
import Saisie from "./pages/Saisie.jsx";
import Services from "./pages/Services.jsx";

const Patients = lazy(() => import("./pages/Patients.jsx"));
const Rapports = lazy(() => import("./pages/Rapports.jsx"));

export default function App() {
  const { moi, donnees, erreur, admin, soignant } = useApp();
  if (moi === null) return <Connexion />;
  if (moi && moi.etat !== "accepte") return <Attente />;
  if (!moi || !donnees?.reglages) {
    return (
      <div className="connexion marge">
        <div className="carte">
          <p>{erreur || "Chargement…"}</p>
          {erreur && <button onClick={() => window.location.reload()}>Réessayer</button>}
        </div>
      </div>
    );
  }
  return (
    <Suspense fallback={<p className="marge" style={{ paddingTop: 40 }}>Chargement…</p>}>
      <Routes>
        <Route element={<Cadre />}>
          <Route index element={<Accueil />} />
          <Route path="saisie" element={<Saisie />} />
          <Route path="saisie/:date" element={<Saisie />} />
          <Route path="calendrier" element={<Calendrier />} />
          <Route path="activites" element={<Activites />} />
          <Route path="campagnes" element={<Campagnes />} />
          <Route path="impact" element={<Impact />} />
          <Route path="services" element={<Services />} />
          <Route path="photos" element={<Photos />} />
          <Route path="rapports" element={<Rapports />} />
          {soignant && <Route path="patients" element={<Patients />} />}
          {admin && <Route path="equipe" element={<Equipe />} />}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
