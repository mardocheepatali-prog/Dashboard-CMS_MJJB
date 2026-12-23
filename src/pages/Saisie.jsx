import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Page } from "../composants/Cadre.jsx";
import { Champ, ChampNombre, Choix, Erreur, lireFormulaire } from "../composants/Champs.jsx";
import { BoutonConfirme, Dialogue } from "../composants/Dialogue.jsx";
import Galerie from "../composants/Galerie.jsx";
import { useApp } from "../contexte.jsx";
import { api } from "../outils/api.js";
import { MOTIFS_ANNULATION } from "../outils/constantes.js";
import { formaterDate } from "../outils/format.js";

const COMPTES = ["total", "patients", "accompagnants", "hommes", "femmes", "enceintes", "questions", "satisfaits"];
const REPONSES = ["avant0", "avant1", "avant2", "apres0", "apres1", "apres2"];

function FicheSeance({ seance, onEnregistree }) {
  const { serviceDe, recharger, dire } = useApp();
  const b = seance.bilan;
  const [tenue, setTenue] = useState(b?.tenue ?? true);
  const [erreur, setErreur] = useState("");
  const [occupe, setOccupe] = useState(false);
  const chiffre = (nom) => (b?.tenue ? b[nom] : "");

  const enregistrer = async (e) => {
    e.preventDefault();
    const v = lireFormulaire(e.currentTarget, tenue ? [...COMPTES, ...REPONSES] : []);
    if (tenue && [...COMPTES, ...REPONSES].some((nom) => v[nom] === null)) {
      setErreur("Remplissez toutes les cases. Mettez 0 s’il n’y a personne.");
      return;
    }
    const corps = tenue
      ? {
          tenue, note: v.note, ...Object.fromEntries(COMPTES.map((nom) => [nom, v[nom]])),
          avant: [v.avant0, v.avant1, v.avant2], apres: [v.apres0, v.apres1, v.apres2],
        }
      : { tenue, motif: v.motif, note: v.note };
    setOccupe(true);
    try {
      // Django vérifie la cohérence des nombres et renvoie une phrase claire en cas d'erreur.
      await api.remplacer(`seances/${seance.date}/bilan/`, corps);
      setErreur("");
      await recharger("seances");
      onEnregistree(tenue);
    } catch (err) {
      setErreur(err.message);
    }
    setOccupe(false);
  };

  return (
    <form className="fiche-seance" onSubmit={enregistrer} noValidate style={{ marginTop: 16 }}>
      <div className="large carte douce" style={{ borderRadius: 18, padding: "16px 20px" }}>
        <b>{serviceDe(seance.service).nom}</b>
        <div>Message clé : « {seance.message_cle} »</div>
        <div className="discret">{seance.journee}, {seance.organisme}</div>
      </div>
      <Choix titre="La séance a-t-elle eu lieu ?" options={[["oui", "Oui"], ["non", "Non"]]} value={tenue ? "oui" : "non"} onChange={(e) => setTenue(e.target.value === "oui")} />
      {tenue ? (
        <>
          <h3 className="large">Participants, hors équipe</h3>
          <ChampNombre titre="Nombre total" name="total" defaultValue={chiffre("total")} />
          <ChampNombre titre="Patients" name="patients" defaultValue={chiffre("patients")} />
          <ChampNombre titre="Accompagnants" name="accompagnants" defaultValue={chiffre("accompagnants")} />
          <ChampNombre titre="Hommes" name="hommes" defaultValue={chiffre("hommes")} />
          <ChampNombre titre="Femmes" name="femmes" defaultValue={chiffre("femmes")} />
          <ChampNombre titre="Dont femmes enceintes" name="enceintes" defaultValue={chiffre("enceintes")} />
          <h3 className="large">Participation et compréhension</h3>
          <ChampNombre titre="Ont posé une question" name="questions" defaultValue={chiffre("questions")} />
          <ChampNombre titre="Personnes satisfaites" name="satisfaits" defaultValue={chiffre("satisfaits")} />
          {["avant", "apres"].map((moment) => (
            <div className="trois-reponses" key={moment}>
              <b>Bonnes réponses {moment === "avant" ? "avant" : "après"} la causerie</b>
              {[0, 1, 2].map((i) => (
                <ChampNombre key={i} titre={`Question ${i + 1}`} name={`${moment}${i}`} defaultValue={b?.tenue ? b[moment][i] : ""} />
              ))}
            </div>
          ))}
        </>
      ) : (
        <Choix titre="Motif d’annulation" name="motif" options={MOTIFS_ANNULATION} defaultValue={b?.motif || "Pluie"} />
      )}
      <Champ className="large" titre="Difficulté ou suite à donner (une phrase)" name="note" maxLength={200} defaultValue={b?.note} />
      <Erreur>{erreur}</Erreur>
      <div className="large boutons">
        <button type="submit" disabled={occupe}>Enregistrer la séance</button>
        {b && (
          <BoutonConfirme
            question="Effacer cette saisie ?"
            action={async () => {
              await api.supprimer(`seances/${seance.date}/bilan/`);
              await recharger("seances");
              dire("Saisie effacée.");
            }}
          >
            Effacer cette saisie
          </BoutonConfirme>
        )}
      </div>
    </form>
  );
}

export default function Saisie() {
  const { donnees, peutSaisir } = useApp();
  const { date } = useParams();
  const aller = useNavigate();
  const [merci, setMerci] = useState(null);
  const miennes = donnees.seances.filter((s) => peutSaisir(s.service));
  const seance = miennes.find((s) => s.date === (merci?.date || date)) || miennes.find((s) => !s.bilan) || miennes[0];

  return (
    <Page titre="Saisir une séance" texte="Des nombres seulement : aucun nom de participant.">
      {!seance ? (
        <section className="carte"><p>Aucune séance n’est prévue pour votre service.</p></section>
      ) : (
        <>
          <section className="carte">
            <Choix
              titre="Séance"
              value={seance.date}
              onChange={(e) => aller(`/saisie/${e.target.value}`)}
              options={miennes.map((s) => [s.date, `${s.bilan ? "✓ " : ""}${formaterDate(s.date)} : ${s.theme}`])}
            />
            <FicheSeance key={`${seance.date}-${Boolean(seance.bilan)}`} seance={seance} onEnregistree={(tenue) => setMerci({ date: seance.date, tenue })} />
          </section>
          <section className="carte">
            <h2 style={{ marginBottom: 12 }}>
              Photos de la séance <span className="discret" style={{ fontSize: 17, fontWeight: 400 }}>facultatif</span>
            </h2>
            <Galerie key={`${seance.date}-${Boolean(merci)}`} seance={seance.date} ajout />
          </section>
        </>
      )}
      {merci && (
        <Dialogue titre="Séance enregistrée. Merci !" onFermer={() => { setMerci(null); aller("/"); }}>
          {merci.tenue && (
            <>
              <p style={{ marginBottom: 14 }}>Voulez-vous ajouter des photos ? C’est facultatif.</p>
              <Galerie seance={merci.date} ajout />
            </>
          )}
          <div className="boutons" style={{ marginTop: 16 }}>
            <button onClick={() => { setMerci(null); aller("/"); }}>Terminer</button>
          </div>
        </Dialogue>
      )}
    </Page>
  );
}
