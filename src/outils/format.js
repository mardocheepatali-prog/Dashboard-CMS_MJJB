const enDate = (iso) => new Date(`${iso}T12:00:00`);

export const formaterDate = (iso, options = { day: "numeric", month: "long" }) =>
  enDate(iso).toLocaleDateString("fr-FR", options).replace(/(^| )1 /, "$11er ");

export const jourEtDate = (iso) => formaterDate(iso, { weekday: "long", day: "numeric", month: "long" });

export const majuscule = (texte) => texte[0].toUpperCase() + texte.slice(1);

export const nombre = (n) => Number(n || 0).toLocaleString("fr-FR");

export const somme = (liste, lire) => liste.reduce((total, x) => total + (Number(lire(x)) || 0), 0);

export const moyenne = (liste, lire) => (liste.length ? Math.round(somme(liste, lire) / liste.length) : 0);

export const pourcent = (partie, tout) => (tout ? Math.round((partie / tout) * 100) : 0);

export const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;

export const joursEntre = (debut, fin) => Math.round((enDate(fin) - enDate(debut)) / 864e5);

export const dateDuJour = () => {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
};

export const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
export const MOIS_LONGS = [
  "janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];

/** Propose un fichier à enregistrer. */
export function telecharger(blob, nom) {
  const lien = document.createElement("a");
  lien.href = URL.createObjectURL(blob);
  lien.download = nom;
  lien.click();
  setTimeout(() => URL.revokeObjectURL(lien.href), 5000);
}
