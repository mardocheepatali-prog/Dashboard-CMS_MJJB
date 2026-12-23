import { useState } from "react";
import { Page } from "../composants/Cadre.jsx";
import { Choix } from "../composants/Champs.jsx";
import { useApp } from "../contexte.jsx";
import { api } from "../outils/api.js";
import { seancesTenues } from "../outils/calculs.js";
import { CENTRE } from "../outils/constantes.js";
import { formaterDate, telecharger } from "../outils/format.js";
import { rapportBilan, rapportSeance, versWord } from "../outils/rapports.js";

const EN_COLONNE = { display: "grid", gap: 14, alignContent: "start" };

function Rapport({ rapport }) {
  const max = Math.max(1, ...(rapport.mois || []).map((m) => m.total));
  return (
    <>
      <h2>{rapport.titre}</h2>
      <p className="discret" style={{ margin: "4px 0 18px" }}>{CENTRE} · {rapport.sousTitre}</p>
      {rapport.mois && (
        <>
          <h3 style={{ marginBottom: 10 }}>Participants par mois</h3>
          <div className="par-mois" style={{ marginBottom: 22 }}>
            {rapport.mois.map((m) => (
              <div key={m.nom}>
                <b style={{ color: "var(--ink)" }}>{m.total || ""}</b>
                <i style={{ height: (m.total / max) * 120 }} />
                {m.nom}
              </div>
            ))}
          </div>
        </>
      )}
      {rapport.blocs.map((bloc) => (
        <div key={bloc.titre}>
          <h3 style={{ margin: "18px 0 4px" }}>{bloc.titre}</h3>
          <table>
            <tbody>
              {bloc.lignes.map(([titre, valeur]) => (
                <tr key={titre}><td className="discret" style={{ width: "38%" }}>{titre}</td><td>{valeur}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </>
  );
}

export default function Rapports() {
  const { donnees, serviceDe, aujourdhui, dire } = useApp();
  const tenues = seancesTenues(donnees.seances).reverse();
  const [date, setDate] = useState(tenues[0]?.date);
  const [periode, setPeriode] = useState("1");
  const [rapport, setRapport] = useState(null);

  const preparer = async (texte, fabriquer, nom) => {
    dire(texte);
    try {
      telecharger(await fabriquer(), nom);
      dire("Fichier prêt.");
    } catch (e) {
      dire(e.message);
    }
  };
  const seance = tenues.find((s) => s.date === date);

  return (
    <Page titre="Rapports" texte="Rapports de séance, bilans pour la direction et données complètes.">
      <div className="trois hors-impression">
        <section className="carte" style={EN_COLONNE}>
          <h3>Rapport d’une séance</h3>
          {seance ? (
            <>
              <Choix titre="Séance" value={date} onChange={(e) => setDate(e.target.value)} options={tenues.map((s) => [s.date, `${formaterDate(s.date)} : ${serviceDe(s.service).nom_court}`])} />
              <button onClick={() => setRapport(rapportSeance(seance, serviceDe(seance.service)))}>Préparer le rapport</button>
            </>
          ) : (
            <p className="discret">Disponible après la première séance saisie.</p>
          )}
        </section>
        <section className="carte" style={EN_COLONNE}>
          <h3>Bilan pour la direction</h3>
          <Choix titre="Période" value={periode} onChange={(e) => setPeriode(e.target.value)} options={[["1", "Premier semestre 2027"], ["2", "Second semestre 2027"], ["0", "Année 2027"]]} />
          <button onClick={() => setRapport(rapportBilan(Number(periode), donnees, aujourdhui))}>Préparer le bilan</button>
        </section>
        <section className="carte" style={EN_COLONNE}>
          <h3>Toutes les données</h3>
          <p>Séances, activités internes, campagnes et impact. Les fiches des patients n’y sont jamais.</p>
          <button onClick={() => preparer("Préparation du fichier…", () => api.lire("export/excel/"), "Donnees CMS 2027.xlsx")}>Télécharger en Excel</button>
        </section>
      </div>
      {rapport && (
        <section className="carte">
          <Rapport rapport={rapport} />
          <div className="boutons hors-impression" style={{ marginTop: 20 }}>
            <button onClick={() => preparer("Préparation du document…", () => versWord(rapport), rapport.fichier)}>Télécharger en Word</button>
            <button className="contour" onClick={() => window.print()}>Imprimer</button>
          </div>
        </section>
      )}
    </Page>
  );
}
