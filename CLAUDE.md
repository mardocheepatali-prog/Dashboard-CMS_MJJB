# Consignes pour Claude Code (frontend)

React 19 + Vite, JSX sans TypeScript, react-router-dom. Le backend est un projet Django REST Framework séparé.
L'utilisateur parle français et n'est pas développeur : expliquer simplement, étape par étape.

## Commandes
- `npm run dev` (port 5173 ; `/api` est transmis à http://127.0.0.1:8000, modifiable avec ADRESSE_API)
- `npm run build` : à lancer après chaque modification. Il n'y a pas de tests automatiques ici.

## Architecture
- `src/contexte.jsx` : `useApp()` donne l'utilisateur, ses droits, les données communes et `recharger("seances", …)`.
- `src/outils/api.js` : seul endroit qui appelle le serveur (cookie de session + CSRF).
- Après une écriture : appeler l'API, puis `recharger(...)`, puis `dire("…")`.
- Les patients ne sont PAS dans `donnees` : `pages/Patients.jsx` les demande au serveur à l'ouverture.

## Règles à respecter
- Noms de code, textes et commentaires en français ; phrases courtes, vouvoiement.
- Cacher un bouton n'est pas une protection : tout droit doit être vérifié dans Django.
- Ne rien mettre dans localStorage / sessionStorage (ni patient, ni session, ni jeton).
- Jamais de nom de participant dans les séances, l'impact ou les témoignages : des nombres seulement.
- Aucune donnée de patient dans les rapports, l'Excel ou les messages WhatsApp.
- Le site doit rester lisible à 390 px et à 1280 px, sans défilement horizontal de la page.
- Couleurs : utiliser les variables CSS (`--main`, `--acc`, …) pour que les 4 ambiances fonctionnent. « Vert et doré » est le choix provisoire.
