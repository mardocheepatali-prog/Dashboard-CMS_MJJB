import { moyenne, pourcent, somme } from "./format.js";

export const seancesTenues = (seances) => seances.filter((s) => s.bilan?.tenue);

/** Pourcentage de bonnes réponses aux 3 questions, « avant » ou « apres ». */
export const bonnesReponses = (seances, moment) =>
  pourcent(somme(seances, (s) => somme(s.bilan[moment], (x) => x)), 3 * somme(seances, (s) => s.bilan.total));

/** Services classés par nombre moyen de participants. */
export function classerServices({ services, seances, activites }) {
  return services
    .map((service) => {
      const tenues = seancesTenues(seances).filter((s) => s.service === service.code);
      return {
        service,
        tenues: tenues.length,
        prevues: seances.filter((s) => s.service === service.code).length,
        moyenne: moyenne(tenues, (s) => s.bilan.total),
        questions: somme(tenues, (s) => s.bilan.questions),
        internes: activites.filter((a) => a.service === service.code).length,
      };
    })
    .sort((a, b) => b.moyenne - a.moyenne);
}

/** Séance qui a le plus grand nombre pour ce critère ; en cas d'égalité, la première. */
export const meilleure = (tenues, critere) =>
  tenues.reduce((m, s) => (!m || s.bilan[critere] > m.bilan[critere] ? s : m), null);
