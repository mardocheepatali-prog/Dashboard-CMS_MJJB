import { useNavigate } from "react-router-dom";
import BarresServices from "../composants/BarresServices.jsx";
import { Page } from "../composants/Cadre.jsx";
import { BoutonMessage } from "../composants/Dialogue.jsx";
import { useApp } from "../contexte.jsx";
import { classerServices, meilleure, seancesTenues } from "../outils/calculs.js";
import { HEURE, OBJECTIFS } from "../outils/constantes.js";
import { formaterDate, jourEtDate, joursEntre, majuscule, moyenne, nombre, pluriel, pourcent, somme } from "../outils/format.js";
import { messageAlerte, messageRappel } from "../outils/messages.js";

const Dessin = ({ d }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const TROPHEE = "M7 4h10v5a5 5 0 0 1-10 0zM7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 1-3 3M12 14v4M8 21h8M9 18h6";
const BULLE = "M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12h5";

function Heros({ seance }) {
  const { donnees, serviceDe, admin } = useApp();
  const aller = useNavigate();
  const { photo } = donnees.reglages;
  return (
    <div className="heros">
      <div>
        {seance ? (
          <>
            <div className="accent">Prochaine causerie : {jourEtDate(seance.date)}, {HEURE}</div>
            <h1>{seance.theme}</h1>
            <p>« {seance.message_cle} »</p>
            <p style={{ marginTop: 10, fontWeight: 600, color: "var(--bandInk)" }}>{serviceDe(seance.service).nom}</p>
          </>
        ) : (
          <h1>Toutes les causeries de 2027 sont renseignées</h1>
        )}
        <div className="boutons" style={{ marginTop: 22 }}>
          <button className="dore" onClick={() => aller("/saisie")}>Saisir une séance</button>
          {seance && <BoutonMessage texte={messageRappel(seance, serviceDe(seance.service))}>Copier le rappel WhatsApp</BoutonMessage>}
        </div>
      </div>
      <div className="photo-centre">
        {photo ? <img src={photo} alt="Le centre" />
          : admin ? <button className="contour" onClick={() => aller("/equipe")}>Ajouter la photo du centre</button>
          : "Photo du centre"}
      </div>
    </div>
  );
}

function CampagneEnVue({ campagne }) {
  const { aujourdhui } = useApp();
  const aller = useNavigate();
  if (!campagne) return <section className="carte douce"><h3>Les quatre campagnes sont passées</h3></section>;
  const reste = joursEntre(aujourdhui, campagne.date);
  return (
    <section className="carte douce">
      <h3 style={{ color: "var(--main)" }}>Campagne en vue</h3>
      <div className="compte-a-rebours" style={{ margin: "10px 0" }}>{reste ? pluriel(reste, "jour") : "C’est ce jour"}</div>
      <h3>{campagne.titre}</h3>
      <p style={{ margin: "6px 0 16px" }}>{majuscule(jourEtDate(campagne.date))}. {campagne.depistage}.</p>
      <div className="boutons">
        <button onClick={() => aller("/campagnes")}>Voir les 4 campagnes</button>
        <BoutonMessage texte={messageAlerte(campagne, aujourdhui)}>Copier l’alerte</BoutonMessage>
      </div>
    </section>
  );
}

function Honneur({ tenues }) {
  const { serviceDe } = useApp();
  const suivie = meilleure(tenues, "total");
  const active = meilleure(tenues, "questions");
  return (
    <section className="carte">
      <h2 style={{ marginBottom: 16 }}>À l’honneur</h2>
      {suivie ? (
        <>
          <div className="trois">
            <div className="honneur fort">
              <Dessin d={TROPHEE} />
              <div>Le plus de monde</div>
              <b>{serviceDe(suivie.service).nom_court}</b>
              {suivie.bilan.total} participants, le {formaterDate(suivie.date)}
            </div>
            <div className="honneur clair">
              <Dessin d={BULLE} />
              <div>Le plus d’interventions</div>
              <b>{serviceDe(active.service).nom_court}</b>
              {active.bilan.questions} personnes, le {formaterDate(active.date)}
            </div>
          </div>
          <p className="discret" style={{ marginTop: 14 }}>Bravo à ces deux services, et merci à toutes les équipes.</p>
        </>
      ) : (
        <p className="discret">Les services à féliciter apparaîtront ici après la première séance.</p>
      )}
    </section>
  );
}

export default function Accueil() {
  const { donnees, aujourdhui } = useApp();
  const aller = useNavigate();
  const { seances, campagnes } = donnees;
  const tenues = seancesTenues(seances);
  const total = somme(tenues, (s) => s.bilan.total);
  const satisfaits = pourcent(somme(tenues, (s) => s.bilan.satisfaits), total);
  const premiers = classerServices(donnees).filter((x) => x.tenues).slice(0, 5);
  const atteint = tenues.length > 0 && satisfaits >= OBJECTIFS.satisfaits;

  return (
    <Page heros={<Heros seance={seances.find((s) => s.date >= aujourdhui && !s.bilan)} />}>
      <div className="chiffres">
        <div className="carte">
          <div className="discret">Séances tenues</div>
          <div className="nombre">{tenues.length} <small>sur {seances.length}</small></div>
          <div className="barre" style={{ marginTop: 8 }}>
            <i style={{ width: `${pourcent(tenues.length, seances.length)}%`, background: "var(--acc)" }} />
          </div>
        </div>
        <div className="carte">
          <div className="discret">Participants</div>
          <div className="nombre">{nombre(total)}</div>
          <div className="discret">{moyenne(tenues, (s) => s.bilan.total)} par séance, objectif {OBJECTIFS.participants}</div>
        </div>
        <div className="carte">
          <div className="discret">Ont posé une question</div>
          <div className="nombre">{nombre(somme(tenues, (s) => s.bilan.questions))}</div>
          <div className="discret">{moyenne(tenues, (s) => s.bilan.questions)} par séance, objectif {OBJECTIFS.questions}</div>
        </div>
        <div className="carte doree">
          <div>Personnes satisfaites</div>
          <div className="nombre">{satisfaits} %</div>
          <div>{atteint ? `Objectif de ${OBJECTIFS.satisfaits} % atteint` : `Objectif : ${OBJECTIFS.satisfaits} %`}</div>
        </div>
      </div>
      <div className="deux">
        <Honneur tenues={tenues} />
        <CampagneEnVue campagne={campagnes.find((c) => c.date >= aujourdhui)} />
      </div>
      <section className="carte">
        <h2 style={{ marginBottom: 4 }}>Participants par séance</h2>
        <p className="discret" style={{ marginBottom: 16 }}>
          {premiers.length ? "Moyenne des cinq premiers services" : "Aucune séance saisie pour l’instant"}
        </p>
        <BarresServices classement={premiers} />
        {premiers.length > 0 && (
          <button className="contour" style={{ marginTop: 18 }} onClick={() => aller("/services")}>Voir tous les services</button>
        )}
      </section>
    </Page>
  );
}
