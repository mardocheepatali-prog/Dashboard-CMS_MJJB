import { useCallback, useEffect, useState } from "react";
import { useApp } from "../contexte.jsx";
import { api } from "../outils/api.js";
import { PHOTOS_MAX } from "../outils/constantes.js";
import { formaterDate, pluriel, telecharger } from "../outils/format.js";
import { BoutonConfirme, Dialogue } from "./Dialogue.jsx";

/** Photos d'une séance ({seance: date}), d'une campagne ({campagne: code}) ou, sans cible, les plus récentes. */
export default function Galerie({ seance, campagne, ajout = false }) {
  const { donnees, serviceDe, peutSaisir, soignant, dire } = useApp();
  const [photos, setPhotos] = useState(null);
  const [envoi, setEnvoi] = useState(false);
  const [ouverte, setOuverte] = useState(null);
  const filtre = seance ? `?seance=${seance}` : campagne ? `?campagne=${campagne}` : "";

  const charger = useCallback(() => api.lire(`photos/${filtre}`), [filtre]);
  useEffect(() => {
    let actif = true;
    charger().then((liste) => actif && setPhotos(liste), () => actif && setPhotos([]));
    return () => {
      actif = false;
    };
  }, [charger]);

  const evenement = (photo) => {
    if (photo.campagne) {
      const c = donnees.campagnes.find((x) => x.code === photo.campagne);
      return { titre: c.titre, detail: `${formaterDate(c.date)}, campagne`, permis: soignant };
    }
    const s = donnees.seances.find((x) => x.date === photo.seance);
    return { titre: s.theme, detail: `${formaterDate(s.date)}, ${serviceDe(s.service).nom_court}`, permis: peutSaisir(s.service) };
  };

  const envoyer = async (e) => {
    const champ = e.target;
    const place = PHOTOS_MAX - photos.length;
    const fichiers = [...champ.files];
    setEnvoi(true);
    let ajoutees = 0;
    let probleme = fichiers.length > place ? `Limite de ${PHOTOS_MAX} photos atteinte.` : "";
    for (const fichier of fichiers.slice(0, Math.max(0, place))) {
      const corps = new FormData();
      corps.append("image", fichier);
      corps.append(seance ? "seance" : "campagne", seance || campagne);
      try {
        await api.creer("photos/", corps);
        ajoutees += 1;
      } catch (err) {
        probleme = err.message;
      }
    }
    champ.value = "";
    setEnvoi(false);
    setPhotos(await charger().catch(() => photos));
    dire(`${pluriel(ajoutees, "photo")} ajoutée${ajoutees > 1 ? "s" : ""}. ${probleme}`);
  };

  if (!photos) return <p className="discret">Chargement des photos…</p>;
  return (
    <>
      {ajout && (
        <>
          <label>
            Ajouter des photos ({PHOTOS_MAX} au maximum)
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={envoi || photos.length >= PHOTOS_MAX} onChange={envoyer} />
          </label>
          <p className="discret" style={{ margin: "8px 0 14px" }}>
            {envoi ? "Envoi en cours…" : "L’équipe et le matériel seulement, sans patient reconnaissable."}
          </p>
        </>
      )}
      {photos.length === 0 && <p className="discret">Aucune photo pour l’instant.</p>}
      <div className="galerie">
        {photos.map((photo) => (
          <figure key={photo.id}>
            <button type="button" className="vignette" onClick={() => setOuverte(photo)}>
              <img src={photo.miniature} alt={`Photo : ${evenement(photo).titre}`} loading="lazy" />
            </button>
            {!filtre && <figcaption>{evenement(photo).detail}</figcaption>}
          </figure>
        ))}
      </div>
      {ouverte && (
        <Dialogue titre={evenement(ouverte).titre} onFermer={() => setOuverte(null)}>
          <p className="discret" style={{ marginBottom: 12 }}>{evenement(ouverte).detail}</p>
          <img src={ouverte.url} alt="Agrandissement" style={{ width: "100%", borderRadius: 16, display: "block" }} />
          <div className="boutons" style={{ marginTop: 14 }}>
            <button type="button" onClick={() => setOuverte(null)}>Fermer</button>
            <button
              type="button"
              className="contour"
              onClick={async () => {
                try {
                  telecharger(await api.lire(ouverte.url.replace("/api/", "")), `Photo ${ouverte.seance || ouverte.campagne}.jpg`);
                } catch (e) {
                  dire(e.message);
                }
              }}
            >
              Télécharger
            </button>
            {evenement(ouverte).permis && (
              <BoutonConfirme
                question="Supprimer cette photo ?"
                action={async () => {
                  await api.supprimer(`photos/${ouverte.id}/`);
                  setPhotos((l) => l.filter((p) => p.id !== ouverte.id));
                  setOuverte(null);
                  dire("Photo supprimée.");
                }}
              >
                Supprimer
              </BoutonConfirme>
            )}
          </div>
        </Dialogue>
      )}
    </>
  );
}
