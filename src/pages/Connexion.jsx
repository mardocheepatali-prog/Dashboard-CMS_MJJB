import { useEffect, useRef, useState } from "react";
import { useApp } from "../contexte.jsx";
import { api } from "../outils/api.js";
import { CENTRE } from "../outils/constantes.js";

const SCRIPT_GOOGLE = "https://accounts.google.com/gsi/client";

function chargerGoogle() {
  if (window.google?.accounts?.id) return Promise.resolve();
  return new Promise((ok, ko) => {
    const script = document.createElement("script");
    script.src = SCRIPT_GOOGLE;
    script.onload = ok;
    script.onerror = ko;
    document.head.append(script);
  });
}

const Cadre = ({ children }) => (
  <div className="connexion marge">
    <div className="carte">
      <img src="/logo.png" alt="Congrégation Miséricorde" />
      {children}
    </div>
  </div>
);

export function Connexion() {
  const { setMoi } = useApp();
  const [config, setConfig] = useState(null);
  const [erreur, setErreur] = useState("");
  const bouton = useRef();

  useEffect(() => {
    api.lire("auth/configuration/").then(setConfig, (e) => setErreur(e.message));
  }, []);

  useEffect(() => {
    if (!config?.google_client_id) return;
    const entrer = ({ credential }) => api.creer("auth/google/", { credential }).then(setMoi, (e) => setErreur(e.message));
    chargerGoogle().then(
      () => {
        window.google.accounts.id.initialize({ client_id: config.google_client_id, callback: entrer });
        if (bouton.current) window.google.accounts.id.renderButton(bouton.current, { theme: "outline", size: "large", text: "continue_with", locale: "fr" });
      },
      () => setErreur("Le service de connexion Google n’a pas pu être chargé. Vérifiez la connexion internet."),
    );
  }, [config, setMoi]);

  return (
    <Cadre>
      <h2>{CENTRE}</h2>
      <p>Causeries et campagnes de santé 2027</p>
      <div ref={bouton} />
      {config && !config.google_client_id && !config.connexion_essai && (
        <p className="erreur">La connexion Google n’est pas encore configurée.</p>
      )}
      {erreur && <p className="erreur" role="alert">{erreur}</p>}
      <p className="discret">Réservé au personnel du centre. L’accès est accordé par l’administrateur.</p>
      {config?.connexion_essai && (
        <div className="bandeau">
          <span><b>Développement :</b> entrer sans Google comme</span>
          {[["admin", "Administrateur"], ["soignant", "Soignant"], ["agent", "Agent"], ["attente", "Nouveau"]].map(([compte, nom]) => (
            <button key={compte} onClick={() => api.creer("auth/essai/", { compte }).then(setMoi, (e) => setErreur(e.message))}>{nom}</button>
          ))}
        </div>
      )}
    </Cadre>
  );
}

export function Attente() {
  const { moi, lireMoi, deconnecter } = useApp();
  return (
    <Cadre>
      <h2>En attente de validation</h2>
      <p className="discret">{moi.email}</p>
      <p>Votre demande est bien arrivée. L’administrateur doit accepter votre compte avant que vous puissiez voir ou saisir des données.</p>
      <div className="boutons">
        <button onClick={lireMoi}>Vérifier maintenant</button>
        <button className="contour" onClick={deconnecter}>Se déconnecter</button>
      </div>
    </Cadre>
  );
}
