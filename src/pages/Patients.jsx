import { useCallback, useEffect, useState } from "react";
import { Page } from "../composants/Cadre.jsx";
import { Champ, Choix, Erreur, lireFormulaire } from "../composants/Champs.jsx";
import { BoutonConfirme, Dialogue } from "../composants/Dialogue.jsx";
import { useApp } from "../contexte.jsx";
import { api } from "../outils/api.js";
import { STATUTS_PATIENT } from "../outils/constantes.js";
import { formaterDate, pluriel } from "../outils/format.js";

function Fiche({ fiche, onFermer, onChange }) {
  const { donnees, admin, dire } = useApp();
  const [erreur, setErreur] = useState("");
  const enregistrer = async (e) => {
    e.preventDefault();
    const v = lireFormulaire(e.currentTarget);
    if (!v.nom || !v.telephone) {
      setErreur("Indiquez le nom et le téléphone.");
      return;
    }
    const corps = { ...v, accord: v.accord === "on", rendez_vous: v.rendez_vous || null };
    try {
      if (fiche.id) await api.modifier(`patients/${fiche.id}/`, corps);
      else await api.creer("patients/", corps);
      dire("Fiche enregistrée.");
      onChange();
      onFermer();
    } catch (err) {
      setErreur(err.message);
    }
  };
  return (
    <Dialogue titre={fiche.id ? `Fiche ${fiche.code}` : "Nouvelle fiche"} onFermer={onFermer}>
      <form onSubmit={enregistrer} noValidate autoComplete="off">
        <Champ titre="Nom et prénom" name="nom" defaultValue={fiche.nom} />
        <Champ titre="Téléphone" name="telephone" type="tel" defaultValue={fiche.telephone} />
        {!fiche.id && <Choix titre="Campagne" name="campagne" options={donnees.campagnes.map((c) => [c.code, c.titre])} />}
        <Champ titre="Numéro de dossier" name="dossier" defaultValue={fiche.dossier} />
        <Champ className="large" titre="Orientation" name="orientation" defaultValue={fiche.orientation} />
        <Champ titre="Prochain rendez-vous" name="rendez_vous" type="date" defaultValue={fiche.rendez_vous || ""} />
        <Choix titre="Situation" name="statut" defaultValue={fiche.statut} options={Object.entries(STATUTS_PATIENT)} />
        <Champ className="large" titre="Note utile au suivi" name="note" maxLength={200} defaultValue={fiche.note} />
        <label className="large coche" style={{ display: "flex" }}>
          <input type="checkbox" name="accord" defaultChecked={fiche.accord} />
          La personne a donné son accord écrit pour ce suivi
        </label>
        <Erreur>{erreur}</Erreur>
        <div className="large boutons">
          <button type="submit">Enregistrer</button>
          <button type="button" className="contour" onClick={onFermer}>Fermer</button>
          {fiche.id && admin && (
            <BoutonConfirme
              question="Supprimer cette fiche ?"
              action={async () => {
                await api.supprimer(`patients/${fiche.id}/`);
                dire("Fiche supprimée.");
                onChange();
                onFermer();
              }}
            >
              Supprimer
            </BoutonConfirme>
          )}
        </div>
      </form>
    </Dialogue>
  );
}

export default function Patients() {
  const { donnees, admin, dire, aujourdhui } = useApp();
  const [fiches, setFiches] = useState(null);
  const [journal, setJournal] = useState([]);
  const [ouverte, setOuverte] = useState(null);

  const charger = useCallback(async () => {
    try {
      setFiches(await api.lire("patients/"));
      if (admin) setJournal(await api.lire("patients/journal/"));
    } catch (e) {
      dire(e.message);
    }
  }, [admin, dire]);
  useEffect(() => {
    charger();
  }, [charger]);

  // Le nom et le téléphone ne sont demandés au serveur qu'à l'ouverture, et le serveur note cette consultation.
  const ouvrir = async (id) => {
    try {
      setOuverte(await api.lire(`patients/${id}/`));
      charger();
    } catch (e) {
      dire(e.message);
    }
  };

  return (
    <Page titre="Suivi des patients" texte="Personnes à suivre après un dépistage. Accès réservé aux soignants désignés.">
      <div className="bandeau" style={{ background: "#FBE3E0", color: "#6E150D" }}>
        <span><b>Version expérimentale :</b> n’inscrivez aucun vrai patient avant l’accord de la direction et la version définitive.</span>
      </div>
      <section className="carte">
        <h2>{fiches ? `${pluriel(fiches.length, "personne")} en suivi` : "Chargement…"}</h2>
        {fiches?.map((f) => {
          const depasse = f.rendez_vous && f.rendez_vous < aujourdhui && f.statut !== "termine";
          return (
            <div className="ligne" key={f.id}>
              <div className="date">{f.rendez_vous ? formaterDate(f.rendez_vous, { day: "numeric", month: "short" }) : "Sans date"}</div>
              <div>
                <div className="titre">{f.code} · {f.initiales}</div>
                <div className="discret">{donnees.campagnes.find((c) => c.code === f.campagne)?.titre}</div>
                <div style={{ marginTop: 6 }}>
                  <span className={`etiquette ${depasse ? "alerte" : ""}`}>{depasse ? "Rendez-vous dépassé" : STATUTS_PATIENT[f.statut]}</span>
                </div>
              </div>
              <div className="boutons"><button className="contour" onClick={() => ouvrir(f.id)}>Ouvrir la fiche</button></div>
            </div>
          );
        })}
        <button style={{ marginTop: 14 }} onClick={() => setOuverte({ statut: "a_rappeler" })}>Ajouter une fiche</button>
      </section>
      {admin && (
        <section className="carte">
          <h2 style={{ marginBottom: 8 }}>Journal des consultations</h2>
          {journal.length === 0 && <p className="discret">Chaque ouverture de fiche sera notée ici.</p>}
          {journal.slice(0, 15).map((l) => (
            <p className="discret" key={l.id}>{new Date(l.quand).toLocaleString("fr-FR")}, {l.email} {l.action} {l.code}</p>
          ))}
        </section>
      )}
      {ouverte && <Fiche fiche={ouverte} onFermer={() => setOuverte(null)} onChange={charger} />}
    </Page>
  );
}
