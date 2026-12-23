// Tous les échanges avec Django passent par ici.

const cookie = (nom) => document.cookie.split("; ").find((c) => c.startsWith(`${nom}=`))?.split("=")[1];

export class ErreurApi extends Error {
  constructor(message, statut) {
    super(message);
    this.statut = statut;
  }
}

/** Transforme la réponse d'erreur de Django ({champ: ["message"]}) en une phrase. */
function lireErreur(corps) {
  if (!corps) return "";
  if (typeof corps === "string") return corps;
  if (Array.isArray(corps)) return corps.map(lireErreur).filter(Boolean).join(" ");
  return corps.detail ? lireErreur(corps.detail) : lireErreur(Object.values(corps));
}

async function appeler(methode, chemin, corps) {
  const options = { method: methode, credentials: "same-origin", headers: { Accept: "application/json" } };
  if (methode !== "GET") options.headers["X-CSRFToken"] = cookie("csrftoken") || "";
  if (corps instanceof FormData) options.body = corps;
  else if (corps !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(corps);
  }
  let reponse;
  try {
    reponse = await fetch(`/api/${chemin}`, options);
  } catch {
    throw new ErreurApi("Pas de connexion au serveur. Gardez cette page ouverte et réessayez.", 0);
  }
  if (reponse.status === 204) return null;
  const json = (reponse.headers.get("content-type") || "").includes("json");
  if (reponse.ok) return json ? reponse.json() : reponse.blob();
  if (reponse.status === 401) window.dispatchEvent(new Event("session-fermee"));
  const message = json ? lireErreur(await reponse.json()) : "";
  throw new ErreurApi(message || "Le serveur n'a pas pu répondre. Réessayez dans un instant.", reponse.status);
}

export const api = {
  lire: (chemin) => appeler("GET", chemin),
  creer: (chemin, corps) => appeler("POST", chemin, corps),
  remplacer: (chemin, corps) => appeler("PUT", chemin, corps),
  modifier: (chemin, corps) => appeler("PATCH", chemin, corps),
  supprimer: (chemin) => appeler("DELETE", chemin),
};
