// État partagé : qui est connecté, les données du centre et les petits messages en bas de l'écran.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { api } from "./outils/api.js";
import { dateDuJour } from "./outils/format.js";

const Contexte = createContext(null);
export const useApp = () => useContext(Contexte);

const COLLECTIONS = ["services", "seances", "campagnes", "activites", "impact", "temoignages", "reglages"];
const DATE_DES_EXEMPLES = "2027-03-23";

export function FournisseurApp({ children }) {
  const [moi, setMoi] = useState(undefined); // undefined : on ne sait pas encore ; null : non connecté
  const [donnees, setDonnees] = useState(null);
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");
  const minuterie = useRef();

  const dire = useCallback((texte) => {
    clearTimeout(minuterie.current);
    setMessage(texte);
    minuterie.current = setTimeout(() => setMessage(""), 3500);
  }, []);

  const recharger = useCallback(async (...noms) => {
    const choisis = noms.length ? noms : COLLECTIONS;
    const listes = await Promise.all(choisis.map((nom) => api.lire(`${nom}/`)));
    setDonnees((avant) => ({ ...avant, ...Object.fromEntries(choisis.map((nom, i) => [nom, listes[i]])) }));
  }, []);

  const lireMoi = useCallback(async () => {
    try {
      setMoi(await api.lire("auth/moi/"));
    } catch (e) {
      if (e.statut === 401) setMoi(null);
      else setErreur(e.message);
    }
  }, []);

  useEffect(() => {
    lireMoi();
    const fermer = () => {
      setMoi(null);
      setDonnees(null);
    };
    window.addEventListener("session-fermee", fermer);
    return () => window.removeEventListener("session-fermee", fermer);
  }, [lireMoi]);

  const accepte = moi?.etat === "accepte";
  useEffect(() => {
    if (!accepte) return undefined;
    const charger = () => recharger().then(() => setErreur(""), (e) => setErreur(e.message));
    charger();
    // Au retour sur l'onglet, on récupère ce que les collègues ont saisi.
    const revenir = () => document.visibilityState === "visible" && charger();
    document.addEventListener("visibilitychange", revenir);
    return () => document.removeEventListener("visibilitychange", revenir);
  }, [accepte, moi?.id, recharger]);

  const couleurs = donnees?.reglages?.couleurs || "vert";
  useEffect(() => {
    document.documentElement.dataset.couleurs = couleurs;
  }, [couleurs]);

  const deconnecter = useCallback(async () => {
    try {
      await api.creer("auth/deconnexion/");
      setMoi(null);
      setDonnees(null);
    } catch (e) {
      dire(e.message);
    }
  }, [dire]);

  const valeur = useMemo(() => {
    const admin = accepte && moi.role === "admin";
    return {
      moi, setMoi, lireMoi, deconnecter, donnees, recharger, erreur, dire,
      admin,
      soignant: admin || (accepte && moi.role === "soignant"),
      peutSaisir: (service) => admin || moi?.service === service,
      aujourdhui: donnees?.reglages?.exemples ? DATE_DES_EXEMPLES : dateDuJour(),
      serviceDe: (code) => donnees.services.find((s) => s.code === code),
    };
  }, [moi, donnees, erreur, accepte, lireMoi, deconnecter, recharger, dire]);

  return (
    <Contexte.Provider value={valeur}>
      {children}
      {message && <div className="toast" role="status">{message}</div>}
    </Contexte.Provider>
  );
}
