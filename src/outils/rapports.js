// Un rapport est décrit une seule fois ici, puis affiché à l'écran et exporté en Word.
import { bonnesReponses, seancesTenues } from "./calculs.js";
import { ADRESSE, CENTRE, HEURE, OBJECTIFS } from "./constantes.js";
import { formaterDate, jourEtDate, MOIS, moyenne, nombre, pluriel, pourcent, somme } from "./format.js";

export function rapportSeance(seance, service) {
  const b = seance.bilan;
  return {
    titre: "Rapport de séance",
    sousTitre: `${jourEtDate(seance.date)}, ${HEURE}`,
    fichier: `Rapport causerie ${seance.date}.docx`,
    blocs: [
      {
        titre: "Séance",
        lignes: [
          ["Thème", seance.theme],
          ["Service responsable", service.nom],
          ["Journée de référence", `${seance.journee} (${seance.organisme})`],
          ["Message clé", seance.message_cle],
        ],
      },
      {
        titre: "Participation",
        lignes: [
          ["Participants", b.total],
          ["Patients et accompagnants", `${b.patients} et ${b.accompagnants}`],
          ["Hommes et femmes", `${b.hommes} et ${b.femmes}, dont ${b.enceintes} femmes enceintes`],
          ["Personnes ayant posé une question", b.questions],
        ],
      },
      {
        titre: "Compréhension et satisfaction",
        lignes: [
          ["Bonnes réponses avant", `${bonnesReponses([seance], "avant")} %`],
          ["Bonnes réponses après", `${bonnesReponses([seance], "apres")} %`],
          ["Personnes satisfaites", `${b.satisfaits}, soit ${pourcent(b.satisfaits, b.total)} %`],
          ["Difficulté ou suite à donner", b.note || "Aucune"],
        ],
      },
    ],
  };
}

const PERIODES = { 1: "Bilan du premier semestre 2027", 2: "Bilan du second semestre 2027", 0: "Bilan annuel 2027" };

/** periode : 1 ou 2 pour un semestre, 0 pour l'année. */
export function rapportBilan(periode, { seances, activites, campagnes, services }, aujourdhui) {
  const dansPeriode = (x) => periode === 0 || (Number(x.date.slice(5, 7)) <= 6) === (periode === 1);
  const prevues = seances.filter(dansPeriode);
  const tenues = seancesTenues(prevues);
  const internes = activites.filter(dansPeriode);
  const faites = campagnes.filter((c) => dansPeriode(c) && c.bilan);
  const total = somme(tenues, (s) => s.bilan.total);
  return {
    titre: PERIODES[periode],
    sousTitre: `Situation au ${formaterDate(aujourdhui, { day: "numeric", month: "long", year: "numeric" })}`,
    fichier: `${PERIODES[periode]}.docx`,
    mois: MOIS.map((nom, i) => ({
      nom,
      total: somme(tenues.filter((s) => Number(s.date.slice(5, 7)) === i + 1), (s) => s.bilan.total),
    })).filter((_, i) => periode === 0 || i < 6 === (periode === 1)),
    blocs: [
      {
        titre: "Résultats et objectifs",
        lignes: [
          ["Séances tenues", `${tenues.length} sur ${prevues.length} prévues (objectif annuel : ${OBJECTIFS.seances} %)`],
          ["Séances annulées", prevues.filter((s) => s.bilan && !s.bilan.tenue).length],
          ["Participants par séance", `${moyenne(tenues, (s) => s.bilan.total)} (objectif : ${OBJECTIFS.participants})`],
          ["Total des participants", nombre(total)],
          ["Questions par séance", `${moyenne(tenues, (s) => s.bilan.questions)} personnes (objectif : ${OBJECTIFS.questions})`],
          [
            "Bonnes réponses avant et après",
            `${bonnesReponses(tenues, "avant")} % puis ${bonnesReponses(tenues, "apres")} % (objectif : ${OBJECTIFS.reponses} %)`,
          ],
          ["Personnes satisfaites", `${pourcent(somme(tenues, (s) => s.bilan.satisfaits), total)} % (objectif : ${OBJECTIFS.satisfaits} %)`],
          ["Activités internes", `${internes.length}, avec ${nombre(somme(internes, (a) => a.total))} participants`],
        ],
      },
      {
        titre: "Campagnes de dépistage",
        lignes: faites.length
          ? faites.map(({ titre, bilan: b }) => [
              titre,
              `${b.hommes + b.femmes} personnes dépistées, ${b.anormaux} résultats anormaux, ${b.orientes} orientées, ${b.vaccines} vaccinées`,
            ])
          : [["Campagnes", "Aucun bilan saisi pour cette période"]],
      },
      {
        titre: "Participation par service",
        lignes: services.map((service) => {
          const siennes = tenues.filter((s) => s.service === service.code);
          return [
            service.nom,
            siennes.length
              ? `${pluriel(siennes.length, "séance")}, ${moyenne(siennes, (s) => s.bilan.total)} participants en moyenne`
              : "Aucune séance sur la période",
          ];
        }),
      },
    ],
  };
}

/** La bibliothèque Word est lourde : elle n'est chargée qu'au premier téléchargement. */
export async function versWord(rapport) {
  const w = await import("docx");
  const cellule = (texte, gras, largeur) =>
    new w.TableCell({
      width: { size: largeur, type: w.WidthType.PERCENTAGE },
      margins: { top: 60, bottom: 60, left: 100, right: 100 },
      children: [new w.Paragraph({ children: [new w.TextRun({ text: String(texte), bold: gras })] })],
    });
  const tableau = (lignes) =>
    new w.Table({
      width: { size: 100, type: w.WidthType.PERCENTAGE },
      rows: lignes.map(
        ([titre, valeur]) => new w.TableRow({ cantSplit: true, children: [cellule(titre, true, 38), cellule(valeur, false, 62)] }),
      ),
    });
  const titre = (texte, niveau) =>
    new w.Paragraph({ text: texte, heading: niveau, spacing: { before: 240, after: 100 }, keepNext: true });
  const parMois = rapport.mois
    ? [titre("Participants par mois", w.HeadingLevel.HEADING_2), tableau(rapport.mois.map((m) => [m.nom, m.total]))]
    : [];

  const document = new w.Document({
    styles: { default: { document: { run: { font: "Calibri", size: 22 } } } },
    sections: [
      {
        children: [
          new w.Paragraph({ alignment: w.AlignmentType.CENTER, children: [new w.TextRun({ text: CENTRE, bold: true, size: 28 })] }),
          new w.Paragraph({ alignment: w.AlignmentType.CENTER, text: ADRESSE }),
          titre(rapport.titre, w.HeadingLevel.HEADING_1),
          new w.Paragraph(rapport.sousTitre),
          ...parMois,
          ...rapport.blocs.flatMap((b) => [titre(b.titre, w.HeadingLevel.HEADING_2), tableau(b.lignes)]),
          new w.Paragraph({ text: "Signature :", spacing: { before: 500 } }),
        ],
      },
    ],
  });
  return w.Packer.toBlob(document);
}
