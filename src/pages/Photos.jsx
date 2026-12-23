import { useState } from "react";
import { Page } from "../composants/Cadre.jsx";
import { Choix } from "../composants/Champs.jsx";
import Galerie from "../composants/Galerie.jsx";
import { useApp } from "../contexte.jsx";
import { formaterDate } from "../outils/format.js";

export default function Photos() {
  const { donnees, peutSaisir, soignant, aujourdhui } = useApp();
  const [choix, setChoix] = useState(""); // date d'une séance ou code d'une campagne
  const campagne = donnees.campagnes.find((c) => c.code === choix);
  const seance = donnees.seances.find((s) => s.date === choix);
  const permis = campagne ? soignant : Boolean(seance) && peutSaisir(seance.service);
  const passees = donnees.seances.filter((s) => s.date <= aujourdhui || s.bilan).reverse();
  return (
    <Page titre="Photos" texte="Les souvenirs des séances et des campagnes. L’ajout est facultatif.">
      <section className="carte">
        <Choix
          titre="Voir les photos de"
          value={choix}
          onChange={(e) => setChoix(e.target.value)}
          options={[
            ["", "Toutes les plus récentes"],
            ...passees.map((s) => [s.date, `${formaterDate(s.date)} : ${s.theme}`]),
            ...donnees.campagnes.map((c) => [c.code, `Campagne du ${formaterDate(c.date)} : ${c.titre}`]),
          ]}
        />
        {!permis && (
          <p className="discret" style={{ margin: "14px 0" }}>
            {choix ? "Seul le service concerné peut ajouter ses photos." : "Choisissez une séance ou une campagne pour ajouter des photos."}
          </p>
        )}
        <div style={{ marginTop: 16 }}>
          <Galerie key={choix} seance={seance?.date} campagne={campagne?.code} ajout={permis} />
        </div>
      </section>
    </Page>
  );
}
