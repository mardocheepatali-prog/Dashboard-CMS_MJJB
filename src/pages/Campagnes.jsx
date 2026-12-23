import { useState } from "react";
import { Page } from "../composants/Cadre.jsx";
import { ChampNombre, Erreur, lireFormulaire } from "../composants/Champs.jsx";
import { BoutonMessage, Dialogue } from "../composants/Dialogue.jsx";
import { useApp } from "../contexte.jsx";
import { api } from "../outils/api.js";
import { jourEtDate, joursEntre, majuscule, nombre, pluriel } from "../outils/format.js";
import { messageAlerte } from "../outils/messages.js";

const CHAMPS = [
  ["hommes", "Hommes dépistés"], ["femmes", "Femmes dépistées"], ["anormaux", "Résultats anormaux"],
  ["orientes", "Personnes orientées"], ["vaccines", "Personnes vaccinées"],
];
const ARGENT = [["recettes", "Recettes (FCFA)"], ["depenses", "Dépenses (FCFA)"]];

function FicheCampagne({ campagne, onFermer }) {
  const { admin, recharger, dire } = useApp();
  const [erreur, setErreur] = useState("");
  const champs = admin ? [...CHAMPS, ...ARGENT] : CHAMPS;
  const enregistrer = async (e) => {
    e.preventDefault();
    const v = lireFormulaire(e.currentTarget, champs.map(([nom]) => nom));
    if (champs.some(([nom]) => v[nom] === null)) {
      setErreur("Remplissez toutes les cases. Mettez 0 si besoin.");
      return;
    }
    try {
      await api.remplacer(`campagnes/${campagne.code}/bilan/`, v);
      await recharger("campagnes");
      dire("Bilan enregistré.");
      onFermer();
    } catch (err) {
      setErreur(err.message);
    }
  };
  return (
    <Dialogue titre={campagne.titre} onFermer={onFermer}>
      <form onSubmit={enregistrer} noValidate>
        {champs.map(([nom, titre]) => <ChampNombre key={nom} titre={titre} name={nom} defaultValue={campagne.bilan?.[nom]} />)}
        <Erreur>{erreur}</Erreur>
        <div className="large boutons">
          <button type="submit">Enregistrer</button>
          <button type="button" className="contour" onClick={onFermer}>Annuler</button>
        </div>
      </form>
    </Dialogue>
  );
}

export default function Campagnes() {
  const { donnees, soignant, admin, aujourdhui } = useApp();
  const [ouverte, setOuverte] = useState(null);
  return (
    <Page titre="Campagnes de dépistage 2027" texte="Quatre samedis au centre, un par trimestre.">
      <div className="deux">
        {donnees.campagnes.map((c) => {
          const b = c.bilan;
          const reste = joursEntre(aujourdhui, c.date);
          return (
            <section className="carte" key={c.code} style={{ display: "grid", gap: 10, alignContent: "start" }}>
              <div className="boutons" style={{ justifyContent: "space-between" }}>
                <b className="date">{majuscule(jourEtDate(c.date))}</b>
                <span className={`etiquette ${b ? "plein" : reste > 0 ? "" : "alerte"}`}>
                  {b ? "Réalisée" : reste > 0 ? `Dans ${pluriel(reste, "jour")}` : "À renseigner"}
                </span>
              </div>
              <h2>{c.titre}</h2>
              <p><b>Dépistage :</b> {c.depistage}</p>
              <p><b>Vaccination et suite :</b> {c.vaccination}</p>
              {b && (
                <div className="chiffres" style={{ gap: 10 }}>
                  {[["dépistées", b.hommes + b.femmes], ["résultats anormaux", b.anormaux], ["orientées", b.orientes], ["vaccinées", b.vaccines]].map(([nom, n]) => (
                    <div key={nom}><div className="nombre" style={{ fontSize: 32 }}>{nombre(n)}</div><div className="discret">{nom}</div></div>
                  ))}
                </div>
              )}
              {b && admin && (
                <p className="discret">Recettes {nombre(b.recettes)} F, dépenses {nombre(b.depenses)} F, solde {nombre(b.recettes - b.depenses)} F</p>
              )}
              <div className="boutons" style={{ marginTop: 6 }}>
                {soignant && <button className={b ? "contour" : ""} onClick={() => setOuverte(c)}>{b ? "Modifier le bilan" : "Saisir le bilan"}</button>}
                {!b && <BoutonMessage texte={messageAlerte(c, aujourdhui)}>Copier l’alerte WhatsApp</BoutonMessage>}
              </div>
            </section>
          );
        })}
      </div>
      {ouverte && <FicheCampagne campagne={ouverte} onFermer={() => setOuverte(null)} />}
    </Page>
  );
}
