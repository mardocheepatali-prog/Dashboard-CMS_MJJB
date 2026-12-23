import { useCallback, useEffect, useState } from "react";
import { Page } from "../composants/Cadre.jsx";
import { Choix, lireFormulaire } from "../composants/Champs.jsx";
import { BoutonConfirme } from "../composants/Dialogue.jsx";
import { useApp } from "../contexte.jsx";
import { api } from "../outils/api.js";
import { AMBIANCES } from "../outils/constantes.js";

function Collegue({ membre, onChange }) {
  const { donnees, dire } = useApp();
  const accepte = membre.etat === "accepte";
  const enregistrer = async (e) => {
    e.preventDefault();
    const { service, role } = lireFormulaire(e.currentTarget);
    try {
      await api.modifier(`membres/${membre.id}/`, { service: service || null, role, etat: "accepte" });
      dire("Accès enregistré.");
      onChange();
    } catch (err) {
      dire(err.message);
    }
  };
  return (
    <div className="bloc" style={{ padding: "16px 0", borderTop: "1px solid var(--line)", display: "grid", gap: 12 }}>
      <div className="boutons" style={{ justifyContent: "space-between" }}>
        <div><b>{membre.nom}</b><div className="discret" style={{ overflowWrap: "anywhere" }}>{membre.email}</div></div>
        <span className={`etiquette ${accepte ? "plein" : "alerte"}`}>{accepte ? "Accepté" : "En attente"}</span>
      </div>
      <form onSubmit={enregistrer}>
        <Choix titre="Service" name="service" defaultValue={membre.service || ""} options={[["", "Choisir"], ...donnees.services.map((s) => [s.code, s.nom])]} />
        <Choix titre="Accès" name="role" defaultValue={membre.role} options={[["agent", "Agent : saisie seulement"], ["soignant", "Soignant : saisie et patients"]]} />
        <div className="boutons">
          <button type="submit">{accepte ? "Enregistrer" : "Accepter"}</button>
          <BoutonConfirme
            question={accepte ? "Retirer l’accès de ce collègue ?" : "Refuser cette demande ?"}
            detail="Il ne pourra plus rien voir. Il pourra refaire une demande en se reconnectant."
            action={async () => {
              await api.supprimer(`membres/${membre.id}/`);
              onChange();
            }}
          >
            {accepte ? "Retirer" : "Refuser"}
          </BoutonConfirme>
        </div>
      </form>
    </div>
  );
}

export default function Equipe() {
  const { donnees, recharger, dire } = useApp();
  const [membres, setMembres] = useState(null);
  const { couleurs, photo, exemples } = donnees.reglages;
  const charger = useCallback(() => api.lire("membres/").then(setMembres, (e) => dire(e.message)), [dire]);
  useEffect(() => {
    charger();
  }, [charger]);

  const agir = async (action, texte, ...collections) => {
    try {
      await action();
      await recharger(...collections);
      dire(texte);
    } catch (e) {
      dire(e.message);
    }
  };
  const changerPhoto = (e) => {
    const corps = new FormData();
    corps.append("image", e.target.files[0]);
    e.target.value = "";
    agir(() => api.remplacer("reglages/photo/", corps), "Photo ajoutée à l’accueil.", "reglages");
  };

  return (
    <Page titre="Équipe et réglages" texte="Vous seul acceptez les collègues et choisissez leur accès.">
      <section className="carte">
        <h2>Collègues</h2>
        {membres?.length === 0 && <p className="discret" style={{ marginTop: 10 }}>Les demandes d’accès apparaîtront ici.</p>}
        {membres?.map((m) => <Collegue key={`${m.id}-${m.etat}`} membre={m} onChange={charger} />)}
      </section>
      <section className="carte">
        <h2 style={{ marginBottom: 6 }}>Couleurs du site</h2>
        <p className="discret" style={{ marginBottom: 16 }}>Essayez-les avec vos collègues : le changement vaut pour tout le monde.</p>
        <div className="palettes">
          {Object.entries(AMBIANCES).map(([code, ambiance]) => (
            <button key={code} aria-pressed={code === couleurs} onClick={() => agir(() => api.modifier("reglages/", { couleurs: code }), "Couleurs changées.", "reglages")}>
              <i>{ambiance.couleurs.map((c) => <u key={c} style={{ background: c }} />)}</i>
              {ambiance.nom}
            </button>
          ))}
        </div>
      </section>
      <section className="carte">
        <h2 style={{ marginBottom: 6 }}>Photo du centre</h2>
        <p className="discret" style={{ marginBottom: 14 }}>Choisissez une photo sans patient visible.</p>
        <label>Fichier<input type="file" accept="image/jpeg,image/png,image/webp" onChange={changerPhoto} /></label>
        {photo && (
          <button className="danger" style={{ marginTop: 12 }} onClick={() => agir(() => api.supprimer("reglages/photo/"), "Photo retirée.", "reglages")}>Retirer la photo</button>
        )}
      </section>
      <section className="carte">
        <h2 style={{ marginBottom: 6 }}>Données d’exemple</h2>
        <p className="discret" style={{ marginBottom: 14 }}>
          {exemples ? "Les exemples sont affichés pour la présentation. Videz-les avant la vraie saisie." : "Chargez des exemples pour présenter le site aux collègues."}
        </p>
        <BoutonConfirme
          className={exemples ? "danger" : "contour"}
          question={exemples ? "Tout vider ?" : "Charger les exemples ?"}
          detail="Toutes les séances, activités, campagnes, réponses, photos et fiches saisies seront effacées pour tout le monde. Les collègues et le programme restent."
          action={() => agir(() => (exemples ? api.supprimer("exemples/") : api.creer("exemples/")), exemples ? "Tout est vidé." : "Exemples chargés.")}
        >
          {exemples ? "Tout vider" : "Charger les exemples"}
        </BoutonConfirme>
      </section>
    </Page>
  );
}
