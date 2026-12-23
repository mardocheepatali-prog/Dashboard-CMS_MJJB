import { useState } from "react";
import { Page } from "../composants/Cadre.jsx";
import { ChampNombre, Choix, Erreur, lireFormulaire } from "../composants/Champs.jsx";
import { BoutonConfirme } from "../composants/Dialogue.jsx";
import { useApp } from "../contexte.jsx";
import { api } from "../outils/api.js";
import { GESTES, MOTIFS_VISITE } from "../outils/constantes.js";
import { formaterDate } from "../outils/format.js";

const INDICATEURS = [
  ["Consultent dans les 3 jours", (r) => r.motif === "maladie" && r.jours <= 3],
  ["Viennent pour un dépistage ou un vaccin", (r) => ["depistage", "vaccin"].includes(r.motif)],
  ["Viennent pour une CPN ou un carnet", (r) => ["cpn", "carnet"].includes(r.motif)],
  ["Ont changé un geste à la maison", (r) => r.geste !== "aucun"],
];

function FormulaireImpact() {
  const { recharger, dire, aujourdhui } = useApp();
  const [motif, setMotif] = useState("maladie");
  const [erreur, setErreur] = useState("");
  const enregistrer = async (e) => {
    e.preventDefault();
    const formulaire = e.currentTarget;
    const v = lireFormulaire(formulaire, ["jours"]);
    try {
      await api.creer("impact/", { ...v, motif, date: aujourdhui });
      await recharger("impact");
      formulaire.reset();
      setErreur("");
      dire("Réponse enregistrée.");
    } catch (err) {
      setErreur(err.message);
    }
  };
  return (
    <form onSubmit={enregistrer} noValidate>
      <Choix className="large" titre="Quel motif l’amène aujourd’hui ?" value={motif} onChange={(e) => setMotif(e.target.value)} options={Object.entries(MOTIFS_VISITE)} />
      {motif === "maladie" && <ChampNombre className="large" titre="Depuis combien de jours est-elle malade ?" name="jours" />}
      <Choix className="large" titre="Qu’a-t-elle changé à la maison ?" name="geste" defaultValue="aucun" options={Object.entries(GESTES)} />
      <Erreur>{erreur}</Erreur>
      <div className="large"><button type="submit">Enregistrer la réponse</button></div>
    </form>
  );
}

export default function Impact() {
  const { donnees, admin, recharger, dire, aujourdhui } = useApp();
  const compter = (critere, premier) => donnees.impact.filter((r) => critere(r) && r.date.slice(5) < "07-01" === premier).length;

  const temoigner = async (e) => {
    e.preventDefault();
    const formulaire = e.currentTarget;
    const { texte } = lireFormulaire(formulaire);
    if (!texte) {
      dire("Écrivez d’abord le témoignage.");
      return;
    }
    try {
      await api.creer("temoignages/", { texte, date: aujourdhui });
      await recharger("temoignages");
      formulaire.reset();
      dire("Témoignage ajouté.");
    } catch (err) {
      dire(err.message);
    }
  };

  return (
    <Page titre="Mesure de l’impact" texte="Ce que les causeries changent dans la vie des patients et de leurs accompagnants.">
      <div className="chiffres">
        {INDICATEURS.map(([nom, critere]) => {
          const [s1, s2] = [compter(critere, true), compter(critere, false)];
          return (
            <div className="carte" key={nom}>
              <div className="nombre">{s1 + s2}</div>
              <div>{nom}</div>
              <div className="discret" style={{ marginTop: 8 }}>1er semestre {s1}, 2e semestre {s2}</div>
            </div>
          );
        })}
      </div>
      <div className="deux">
        <section className="carte">
          <h2 style={{ marginBottom: 6 }}>À l’accueil ou en consultation</h2>
          <p className="discret" style={{ marginBottom: 16 }}>Pour une personne venue après une causerie. Ne notez aucun nom.</p>
          <FormulaireImpact />
        </section>
        <section className="carte">
          <h2 style={{ marginBottom: 6 }}>Témoignages anonymes</h2>
          <form onSubmit={temoigner} style={{ marginBottom: 8 }}>
            <label className="large">
              Ce que la personne a dit, sans nom ni détail reconnaissable
              <textarea name="texte" maxLength={400} rows={3} />
            </label>
            <div className="large"><button type="submit">Ajouter le témoignage</button></div>
          </form>
          {donnees.temoignages.map((t) => (
            <div key={t.id} style={{ padding: "14px 0", borderTop: "1px solid var(--line)" }}>
              « {t.texte} »
              <div className="boutons" style={{ marginTop: 4 }}>
                <span className="discret">{formaterDate(t.date)}</span>
                {admin && (
                  <BoutonConfirme
                    question="Retirer ce témoignage ?"
                    action={async () => {
                      await api.supprimer(`temoignages/${t.id}/`);
                      await recharger("temoignages");
                    }}
                  >
                    Retirer
                  </BoutonConfirme>
                )}
              </div>
            </div>
          ))}
        </section>
      </div>
    </Page>
  );
}
