import { useId } from "react";

/** options : ["a", "b"] ou [["valeur", "texte"], …] */
export function Choix({ titre, options, className, ...props }) {
  const id = useId();
  return (
    <label htmlFor={id} className={className}>
      {titre}
      <select id={id} {...props}>
        {options.map((o) => {
          const [valeur, texte] = Array.isArray(o) ? o : [o, o];
          return <option key={valeur} value={valeur}>{texte}</option>;
        })}
      </select>
    </label>
  );
}

export function Champ({ titre, className, ...props }) {
  const id = useId();
  return <label htmlFor={id} className={className}>{titre}<input id={id} {...props} /></label>;
}

export const ChampNombre = (props) => <Champ type="number" inputMode="numeric" min="0" step="1" {...props} />;

export const Erreur = ({ children }) => (children ? <p className="large erreur" role="alert">{children}</p> : null);

/** Lit un formulaire. Les noms listés dans `nombres` deviennent des nombres ; une case vide devient null. */
export function lireFormulaire(formulaire, nombres = []) {
  const valeurs = Object.fromEntries([...new FormData(formulaire)].map(([k, v]) => [k, typeof v === "string" ? v.trim() : v]));
  for (const nom of nombres) valeurs[nom] = valeurs[nom] === "" || valeurs[nom] === undefined ? null : Number(valeurs[nom]);
  return valeurs;
}
