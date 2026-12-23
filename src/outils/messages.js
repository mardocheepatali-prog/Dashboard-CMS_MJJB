import { CENTRE, HEURE } from "./constantes.js";
import { jourEtDate, joursEntre, pluriel } from "./format.js";

export const messageRappel = (seance, service) => `*Rappel : causerie éducative*

Service : ${service.nom}
Date : ${jourEtDate(seance.date)} à ${HEURE}
Lieu : cour principale du CMS
Thème : ${seance.theme}
Message clé : « ${seance.message_cle} »

Merci de préparer vos 3 questions et de renseigner la séance le jour même.
${CENTRE}`;

export function messageAlerte(campagne, aujourdhui) {
  const reste = joursEntre(aujourdhui, campagne.date);
  return `*Campagne en vue${reste > 0 ? ` : dans ${pluriel(reste, "jour")}` : ""}*

${campagne.titre}
Date : ${jourEtDate(campagne.date)}
Lieu : ${CENTRE}
Au programme : ${campagne.depistage}
Vaccination et suite : ${campagne.vaccination}

Parlez-en autour de vous et à vos patients.`;
}
