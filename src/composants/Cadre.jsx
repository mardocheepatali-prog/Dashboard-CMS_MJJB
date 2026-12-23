import { useEffect, useRef } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useApp } from "../contexte.jsx";
import { ADRESSE, CENTRE } from "../outils/constantes.js";

/** Emplacement des pages. Chaque page se dessine avec le composant <Page> ci-dessous. */
export default function Cadre() {
  return <Outlet />;
}

function Menu() {
  const { admin, soignant } = useApp();
  const { pathname } = useLocation();
  const menu = useRef();
  useEffect(() => {
    const actif = menu.current.querySelector('[aria-current="page"]');
    if (actif) menu.current.scrollLeft = actif.offsetLeft - (menu.current.clientWidth - actif.clientWidth) / 2;
  }, [pathname]);
  const pages = [
    ["/", "Accueil"], ["/saisie", "Saisir"], ["/calendrier", "Calendrier"], ["/activites", "Activités internes"],
    ["/campagnes", "Campagnes"], ["/impact", "Impact"], ["/services", "Services"], ["/photos", "Photos"],
    ["/rapports", "Rapports"], soignant && ["/patients", "Patients"], admin && ["/equipe", "Équipe et réglages"],
  ].filter(Boolean);
  return (
    <nav aria-label="Menu" ref={menu}>
      {pages.map(([lien, nom]) => (
        <NavLink key={lien} to={lien} end={lien === "/"}>{nom}</NavLink>
      ))}
    </nav>
  );
}

export function Page({ titre, texte, heros, children }) {
  const { deconnecter, donnees } = useApp();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <>
      <header className="entete marge">
        <div className="contenu">
          <div className="haut">
            <div className="logo"><img src="/logo.png" alt="Congrégation Miséricorde" /></div>
            <div className="nom">{CENTRE}<small>Causeries et campagnes 2027</small></div>
            <button className="contour" onClick={deconnecter}>Se déconnecter</button>
          </div>
          <Menu />
          {heros || <div className="titre-page"><h1>{titre}</h1><p>{texte}</p></div>}
        </div>
      </header>
      <main className="marge">
        <div className="contenu">
          {donnees.reglages.exemples && (
            <div className="bandeau hors-impression">
              <span><b>Présentation.</b> Les chiffres sont des exemples et la date est fixée au 23 mars 2027.</span>
            </div>
          )}
          {children}
        </div>
      </main>
      <footer className="marge"><div className="contenu">{CENTRE}, {ADRESSE}</div></footer>
    </>
  );
}
