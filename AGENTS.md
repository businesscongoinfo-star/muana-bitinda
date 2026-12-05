# MUANA BITINDA — Guide du dépôt (agents & développeurs)

Plateforme logistique **mono-fichier Google Apps Script + Google Sheets**.
Il n'y a **pas** de framework front (pas de Next/React) : ne pas réintroduire
de scaffold sans demande explicite.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Toute l'application front (HTML/CSS/JS vanilla, ~1 seul fichier). Compatible HtmlService (`google.script.run`) **et** autonome en mode démo. |
| `code.gs` | Backend Apps Script v4.0 : auth par jeton, CRUD Sheets, calcul de stock. |
| `server.js` | Serveur statique zéro-dépendance pour la démo/prévisualisation locale. |

## Règles à respecter

1. **Compatibilité Apps Script** : `index.html` doit rester un fichier unique
   sans bundling. Les appels serveur passent par l'adaptateur `Api`
   (`google.script.run` en production, `DemoApi` en démo) — ne jamais appeler
   `google.script.run` directement dans les écrans.
2. **Mode démo** : toute nouvelle fonction backend exposée au front doit avoir
   son équivalent dans `DemoApi` (même nom, mêmes formes d'objets retournées),
   sinon la prévisualisation casse. Détection : `IS_DEMO`.
3. **Schéma Sheets figé** : les en-têtes d'onglets dans `HEADERS` (code.gs)
   sont la source de vérité des données existantes. Ne pas renommer de colonnes.
   Le stock est **calculé** (initial + entrées − sorties), jamais stocké en dur.
4. **Écritures backend** : toute fonction qui écrit dans les Sheets doit passer
   par `withLock_(...)` (wrapper + fonction `*Impl_`) pour éviter les doublons.
5. **Sécurité** : ne jamais remettre de mot de passe en dur ailleurs que le
   secours d'installation documenté ; le mot de passe admin production vient
   de la propriété de script `MB_ADMIN_PASSWORD` (`getAdminPassword_()`).
6. **Front** : icônes via le dictionnaire `ICONS` / `data-icon` (SVG), pas
   d'emojis dans l'interface. Échapper toute donnée utilisateur avec `esc()`.
   Les montants sont en FCFA (`fmtMoney`), les dates backend sont au format
   `jj/mm/aaaa HH:mm` (`parseApiDate` côté front).

## Vérifications

```bash
node --check server.js
cp code.gs /tmp/c.js && node --check /tmp/c.js   # l'extension .gs n'est pas reconnue par node
npm start                                          # démo sur http://localhost:3000
```

Comptes démo : `partenaire@demo.muana` / `admin@demo.muana`.
