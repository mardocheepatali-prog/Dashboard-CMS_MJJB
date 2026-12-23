# Frontend : tableau de bord du CMS Miséricorde Jean-Jacques Bazin

React 19 + Vite 8, en JavaScript. Ce n'est pas du Next.js.
Le site a besoin du backend Django (dossier `backend`), qui doit tourner en même temps.

## Démarrer (Windows, VS Code)

1. Installer **Node.js** version 22.12 ou plus récente (LTS) : https://nodejs.org
2. Démarrer d'abord le backend (voir son `README.md`) et laisser son terminal ouvert.
3. Dans VS Code : Terminal > Nouveau terminal, puis :

```
cd frontend
npm install
npm run dev
```

4. Ouvrir **http://localhost:5173** (pas 127.0.0.1), puis choisir « Administrateur ».

Si PowerShell refuse `npm`, ouvrir un terminal « Invite de commandes » (flèche à côté du +).

## Où trouver quoi

| Dossier | Contenu |
|---|---|
| `src/pages/` | Une page par fichier : Accueil, Saisie, Calendrier, Campagnes… |
| `src/composants/` | Menu, champs, fenêtres, galerie de photos |
| `src/outils/` | Appels au serveur, calculs, messages WhatsApp, rapports Word |
| `src/styles.css` | Les couleurs (4 ambiances, au début du fichier) et la mise en forme |
| `public/logo.png` | Le logo |

## Mettre en ligne

`npm run build` crée le dossier `dist/`. Le site et `/api` doivent être servis **à la même adresse**
(par exemple nginx : `/` vers `dist/` avec retour sur `index.html`, `/api` vers Django), sinon la connexion ne marche pas.
