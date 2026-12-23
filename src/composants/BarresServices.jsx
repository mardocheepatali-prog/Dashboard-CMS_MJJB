import { useApp } from "../contexte.jsx";

/** Barres horizontales : participants par séance, en moyenne. */
export default function BarresServices({ classement }) {
  const { donnees } = useApp();
  const max = Math.max(1, ...classement.map((x) => x.moyenne));
  const multicolore = donnees.reglages.couleurs === "multi";
  return (
    <div className="classement">
      {classement.map(({ service, moyenne }) => (
        <div className="rangee" key={service.code}>
          <span>{service.nom_court}</span>
          <div className="barre">
            <i style={{ width: `${(moyenne / max) * 100}%`, background: multicolore ? service.couleur : undefined }} />
          </div>
          <b>{moyenne}</b>
        </div>
      ))}
    </div>
  );
}
