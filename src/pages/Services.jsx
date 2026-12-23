import BarresServices from "../composants/BarresServices.jsx";
import { Page } from "../composants/Cadre.jsx";
import { useApp } from "../contexte.jsx";
import { classerServices } from "../outils/calculs.js";

export default function Services() {
  const { donnees } = useApp();
  const classement = classerServices(donnees);
  return (
    <Page titre="Les services en action" texte="Participation, interventions et activités de chaque service.">
      <section className="carte">
        <h2 style={{ marginBottom: 16 }}>Participants par séance, en moyenne</h2>
        <BarresServices classement={classement} />
      </section>
      <section className="carte">
        <h2 style={{ marginBottom: 8 }}>Détail par service</h2>
        <div className="defile">
          <table>
            <thead>
              <tr><th>Service</th><th className="droite">Séances</th><th className="droite">Moyenne</th><th className="droite">Questions</th><th className="droite">Internes</th></tr>
            </thead>
            <tbody>
              {classement.map((x) => (
                <tr key={x.service.code}>
                  <td>{x.service.nom_court}</td>
                  <td className="droite">{x.tenues} / {x.prevues}</td>
                  <td className="droite">{x.moyenne}</td>
                  <td className="droite">{x.questions}</td>
                  <td className="droite">{x.internes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </Page>
  );
}
