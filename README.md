# MUANA BITINDA — Plateforme Logistique Professionnelle

Plateforme de gestion logistique pour les partenaires et l’administration : **stock en temps réel, réceptions, évacuations, livraisons suivies de bout en bout, mouvements traçables et reporting administrateur** — montants en FCFA, contexte Congo (Brazzaville, Pointe-Noire, Dolisie…).

> **Version 4.0** — refonte professionnelle complète : design system, graphiques, alertes, exports CSV, impression, mode démo autonome et backend durci (verrous anti-doublons, suivi de statut de livraison, vue admin consolidée). Aucune donnée existante n’est perdue : le schéma Google Sheets et les signatures d’API v3 sont inchangés.

---

## Fonctionnalités

### Espace partenaire
- **Tableau de bord** : KPI (unités disponibles, valeur du stock, produits suivis, alertes), graphique d’activité 14 jours (entrées/sorties), santé du stock (donut), top produits avec jauges, activité récente, livraisons récentes, alertes stock.
- **Mon stock** : recherche, filtre par statut, entrées/sorties par produit, valeur du stock, export CSV, impression.
- **Réceptions** : entrée de marchandise avec total calculé en direct ; alimente automatiquement le stock et les mouvements.
- **Évacuations** : sorties hors livraison (retour fournisseur, avarie/perte, transfert…) avec contrôle du disponible en direct.
- **Livraisons** : pipeline par statut (En attente → En cours → Livrée / Annulée), filtres par statut, avance de statut en un clic, montants produit + frais.
- **Mouvements** : historique complet entrées/sorties avec montants, références et destinations ; filtres et export CSV.
- **Alertes** : cloche de notifications (ruptures, stock faible, livraisons en cours) + pastilles dans la navigation.
- **Profil & sécurité** : informations du compte, changement de mot de passe avec indicateur de force.

### Espace administrateur
- **Pilotage plateforme** : partenaires inscrits/actifs/en attente, stock global, mouvements, livraisons.
- **Partenaires** : validation, suspension et réactivation des comptes (les inscriptions arrivent en « En attente »).
- **Produits (vue globale)** : tous les stocks partenaires, filtres par partenaire/statut, valeur du stock.
- **Statistiques** : produits par partenaire, répartition des comptes, top produits par valeur de stock.

### Transverse
- Recherche globale (touche `/`), actualisation, navigation responsive mobile.
- Exports **CSV** compatibles Excel (séparateur `;`, BOM UTF-8) et **impression** propre des listes.
- Mode **démo autonome** : hors Apps Script, la plateforme fonctionne avec un jeu de données d’exemple complet (persisté dans le navigateur, réinitialisable) — idéal pour les démonstrations et la prévisualisation.
- Interface entièrement en français, icônes SVG (aucun emoji), aucun framework JavaScript : un seul fichier `index.html` rapide et fiable, y compris en HtmlService.

---

## Comptes de démonstration

| Rôle | Email | Mot de passe |
|---|---|---|
| Partenaire | `partenaire@demo.muana` | `demo-partenaire` |
| Administrateur | `admin@demo.muana` | `demo-admin` |

En démo, les boutons « Démo Partenaire / Démo Admin » connectent en un clic. Les données d’exemple (Congo Distribution SARL, Atlantic Négoce…) couvrent tous les écrans : stock faible, rupture, livraisons dans tous les statuts, partenaires en attente.

## Démarrage rapide (démo locale)

Prérequis : Node.js ≥ 18 (aucune dépendance npm).

```bash
npm start          # ou : node server.js
# → http://localhost:3000  (PORT personnalisable via l’environnement)
```

## Architecture

```
index.html   Front-end complet (HTML/CSS/JS vanilla, mono-fichier)
             ├─ Adaptateur API : google.script.run (production)
             │                  ou DemoApi locale (démo / prévisualisation)
             └─ Écrans : auth, dashboard, stock, réceptions, évacuations,
                         livraisons, mouvements, admin, profil, sécurité
code.gs      Backend Google Apps Script (v4.0)
             ├─ Auth par jeton (CacheService, 6 h), rôles ADMIN / PARTENAIRE
             ├─ Stock calculé : initial + entrées − sorties (onglet MOUVEMENTS)
             ├─ Verrous LockService sur toutes les écritures (anti-doublons)
             └─ Onglets Sheets : PARTENAIRES, PRODUITS, MOUVEMENTS, LIVRAISONS,
                                 RÉCEPTIONS, ÉVACUATIONS, UTILISATEURS, PAIEMENTS,
                                 PARAMETRES, TABLEAU DE BORD
server.js    Serveur statique zéro-dépendance (démo / prévisualisation)
```

Le stock n’est jamais stocké en dur : il est **recalculé** à chaque lecture depuis le stock initial et l’historique des mouvements, ce qui garantit la cohérence entre réceptions, évacuations et livraisons.

### API backend (inchangée depuis la v3, étendue en v4)

`login`, `registerPartner`, `getProfile`, `logout`, `changePassword`, `getDashboard`, `getPartnerData`, `addProduct`, `addReception`, `addEvacuation`, `addDelivery`, `adminGetPartners`, `adminUpdatePartnerStatus`, `adminGetProducts` — plus en v4 : **`updateDeliveryStatus`** (avancement d’une livraison) et **`getAdminOverview`** (vue admin consolidée en un appel). Le front retombe automatiquement sur les anciens appels si un backend v3 est encore déployé.

---

## Déploiement en production (Google Apps Script)

1. **Créez un Google Sheet** vierge (il contiendra les données).
2. Dans le Sheet : **Extensions → Apps Script**.
3. Collez `code.gs` dans l’éditeur (remplacez `Code.gs`), puis créez un fichier HTML nommé **`Index`** et collez-y le contenu de `index.html`.
4. Exécutez la fonction **`initialiserMuanaBitinda()`** une première fois (autorisez les accès) : les onglets et l’administrateur par défaut sont créés.
5. **Sécurité** : Paramètres du projet → **Propriétés du script** → ajoutez `MB_ADMIN_PASSWORD` avec un mot de passe fort et unique, puis connectez-vous avec `admin@muanabitinda.site` et changez ce mot de passe. (Sans cette propriété, le mot de passe par défaut du code est utilisé en secours — à éviter en production.)
6. **Déployer → Nouveau déploiement → Application web** : exécuter en tant que « Moi », accès « Toute personne disposant du lien » (ou restreint selon votre politique).
7. Validez les partenaires inscrits depuis l’espace administrateur → **Partenaires**.

> Astuce : le projet peut aussi être poussé avec [clasp](https://github.com/google/clasp) (`clasp push`) si vous renommez `code.gs`/`index.html` selon la structure attendue.

## Sécurité — points d’attention

- Mots de passe hachés SHA-256 côté Apps Script ; session par jeton UUID (6 h) dans `CacheService`.
- Toutes les écritures sont protégées par un **verrou de script** (`LockService`) contre les doublons en cas d’usage simultané.
- Contrôles de stock insuffisant et de périmètre partenaire côté serveur (un partenaire ne voit et ne modifie que ses données).
- **À faire avant une mise en production publique** : définir `MB_ADMIN_PASSWORD`, changer le mot de passe admin créé par défaut, vérifier les paramètres de partage du déploiement web, et envisager une migration du backend vers une base dédiée (ex. Supabase/PostgreSQL) si le volume dépasse quelques milliers de lignes par onglet — le front est déjà découplé via son adaptateur API.

## Structure du dépôt

| Fichier | Rôle |
|---|---|
| `index.html` | Plateforme complète (front + mode démo) |
| `code.gs` | Backend Apps Script v4.0 |
| `server.js` | Serveur statique de démo/prévisualisation (zéro dépendance) |
| `package.json` | Scripts `dev` / `start` / `check` |
| `.env.example` | Variables d’environnement du serveur de démo |

L’ancien scaffold Next.js/Express (vide : aucun dossier `app/` ni `public/`) a été retiré : la plateforme est une application mono-fichier Apps Script, servie en démo par `server.js`.

---

© 2026 MUANA BITINDA — Brazzaville, République du Congo.
