import { useState } from "react";
import { Page } from "../composants/Cadre.jsx";
import { Champ, ChampNombre, Choix, Erreur, lireFormulaire } from "../composants/Champs.jsx";
import { BoutonConfirme } from "../composants/Dialogue.jsx";
import { useApp } from "../contexte.jsx";
import { api } from "../outils/api.js";
import { formaterDate, nombre, pluriel, somme } from "../outils/format.js";

export default function Activites() {
  const { donnees, admin, moi, serviceDe, peutSaisir, recharger, dire, aujourdhui } = useApp();
  const [erreur, setErreur] = useState("");
  const { activites } = donnees;
  const services = admin ? donnees.services : [serviceDe(moi.service)];

  const ajouter = async (e) => {
    e.preventDefault();
    const formulaire = e.currentTarget;
    const v = lireFormulaire(formulaire, ["total", "questions"]);
    if (!v.date || !v.theme || v.total === null) {
      setErreur("Indiquez la date, le thème et le nombre de participants.");
      return;
    }
    try {
      await api.creer("activites/", { ...v, questions: v.questions ?? 0 });
      await recharger("activites");
      formulaire.reset();
      setErreur("");
      dire("Activité ajoutée.");
    } catch (err) {
      setErreur(err.message);
    }
  };

  return (
    <Page titre="Activités internes des services" texte="Les sensibilisations faites dans votre service, en dehors des lundis.">
      <section className="carte">
        <h2 style={{ marginBottom: 16 }}>Ajouter une activité</h2>
        <form onSubmit={ajouter} noValidate>
          <Champ titre="Date" name="date" type="date" defaultValue={aujourdhui} />
          <Choix titre="Service" name="service" options={services.map((s) => [s.code, s.nom])} />
          <Champ className="large" titre="Thème abordé" name="theme" maxLength={140} />
          <ChampNombre titre="Participants" name="total" />
          <ChampNombre titre="Ont posé une question" name="questions" />
          <Champ className="large" titre="Remarque (facultatif)" name="note" maxLength={200} />
          <Erreur>{erreur}</Erreur>
          <div className="large"><button type="submit">Ajouter l’activité</button></div>
        </form>
      </section>
      <section className="carte">
        <h2>{pluriel(activites.length, "activité")}, {nombre(somme(activites, (a) => a.total))} participants</h2>
        {activites.map((a) => (
          <div className="ligne" key={a.id}>
            <div className="date">{formaterDate(a.date)}</div>
            <div>
              <div className="titre">{a.theme}</div>
              <div className="discret">{serviceDe(a.service).nom} · {a.total} participants, {a.questions} avec question</div>
              {a.note && <div>{a.note}</div>}
            </div>
            <div className="boutons">
              {peutSaisir(a.service) && (
                <BoutonConfirme
                  question="Supprimer cette activité ?"
                  action={async () => {
                    await api.supprimer(`activites/${a.id}/`);
                    await recharger("activites");
                    dire("Activité supprimée.");
                  }}
                >
                  Supprimer
                </BoutonConfirme>
              )}
            </div>
          </div>
        ))}
      </section>
    </Page>
  );
}
