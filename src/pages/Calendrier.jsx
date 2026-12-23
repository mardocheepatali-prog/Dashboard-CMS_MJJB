import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Page } from "../composants/Cadre.jsx";
import { Choix } from "../composants/Champs.jsx";
import { BoutonMessage } from "../composants/Dialogue.jsx";
import { useApp } from "../contexte.jsx";
import { HEURE } from "../outils/constantes.js";
import { formaterDate, MOIS_LONGS } from "../outils/format.js";
import { messageRappel } from "../outils/messages.js";

function Etat({ seance, aujourdhui }) {
  const { bilan, date } = seance;
  if (bilan?.tenue) return <span className="etiquette plein">Tenue, {bilan.total} participants</span>;
  if (bilan) return <span className="etiquette alerte">Annulée : {bilan.motif}</span>;
  if (date < aujourdhui) return <span className="etiquette alerte">À renseigner</span>;
  return <span className="etiquette">Prévue</span>;
}

export default function Calendrier() {
  const { donnees, serviceDe, peutSaisir, aujourdhui } = useApp();
  const aller = useNavigate();
  const [service, setService] = useState("");
  const [mois, setMois] = useState("");
  const liste = donnees.seances.filter((s) => (!service || s.service === service) && (!mois || s.date.slice(5, 7) === mois));
  return (
    <Page titre={`Calendrier des ${donnees.seances.length} lundis`} texte={`Chaque lundi non férié à ${HEURE}, dans la cour principale.`}>
      <section className="carte">
        <form style={{ marginBottom: 12 }} onSubmit={(e) => e.preventDefault()}>
          <Choix titre="Service" value={service} onChange={(e) => setService(e.target.value)} options={[["", "Tous les services"], ...donnees.services.map((s) => [s.code, s.nom])]} />
          <Choix titre="Mois" value={mois} onChange={(e) => setMois(e.target.value)} options={[["", "Toute l’année"], ...MOIS_LONGS.map((m, i) => [String(i + 1).padStart(2, "0"), m])]} />
        </form>
        {liste.length === 0 && <p className="discret">Aucune séance pour ce choix.</p>}
        {liste.map((s) => (
          <div className="ligne" key={s.date}>
            <div className="date">{formaterDate(s.date)}</div>
            <div>
              <div className="titre">{s.theme}</div>
              <div className="discret">{serviceDe(s.service).nom} · {s.journee}</div>
              <div style={{ marginTop: 6 }}><Etat seance={s} aujourdhui={aujourdhui} /></div>
            </div>
            <div className="boutons">
              {peutSaisir(s.service) && (
                <button className={s.bilan ? "contour" : ""} onClick={() => aller(`/saisie/${s.date}`)}>{s.bilan ? "Modifier" : "Saisir"}</button>
              )}
              {!s.bilan && <BoutonMessage texte={messageRappel(s, serviceDe(s.service))}>Rappel</BoutonMessage>}
            </div>
          </div>
        ))}
      </section>
    </Page>
  );
}
