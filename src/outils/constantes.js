export const CENTRE = "CMS Miséricorde Jean-Jacques Bazin";
export const ADRESSE = "BP 566 Kégué 16, tél. (228) 92 56 37 09";
export const HEURE = "08 h 10";
export const PHOTOS_MAX = 4;

/** Objectifs chiffrés du programme 2027. */
export const OBJECTIFS = { seances: 90, participants: 30, questions: 5, reponses: 70, satisfaits: 80 };

export const AMBIANCES = {
  vert: { nom: "Vert et doré", couleurs: ["#0B4A38", "#F2B632", "#DDEEDF"] },
  bleu: { nom: "Bleu et turquoise", couleurs: ["#0A2F5C", "#2CC5C0", "#D5E6FF"] },
  multi: { nom: "Multicolore", couleurs: ["#3D4FE0", "#FFD02E", "#FF9A3D"] },
  violet: { nom: "Violet et corail", couleurs: ["#4B1F87", "#FF7F66", "#E3D3F8"] },
};

export const MOTIFS_ANNULATION = ["Pluie", "Jour férié", "Autre"];

export const MOTIFS_VISITE = {
  maladie: "Premiers signes d’une maladie", depistage: "Dépistage", vaccin: "Vaccin", cpn: "CPN",
  carnet: "Carnet de l’enfant", autre: "Autre",
};

export const GESTES = {
  mains: "Lavage des mains", moustiquaire: "Moustiquaire", medicaments: "Pas de médicaments de la rue",
  autre: "Autre geste", aucun: "Aucun",
};

export const STATUTS_PATIENT = {
  a_rappeler: "À rappeler", en_cours: "Suivi en cours", perdu: "Perdu de vue", termine: "Suivi terminé",
};
