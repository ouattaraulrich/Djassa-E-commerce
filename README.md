# DJASSA

Boutique en ligne immersive : React, TypeScript, Three.js, GSAP. Produits et prix fictifs.

```bash
npm install
npm run dev       # http://localhost:5173
npm test          # prix, recherche, panier
npm run build     # vérifie les types puis construit dist/
```

## Où trouver quoi

| Dossier | Rôle |
|---|---|
| `src/pages` | Une page par route, chargée à la demande |
| `src/components` | Composants partagés ; `home/` pour les sections de l'accueil |
| `src/three` | Scènes 3D. `HeroScene` lit la pose que la timeline GSAP écrit dans `pose.ts` |
| `src/animations`, `src/hooks` | GSAP, défilement Lenis, mouvement réduit, appareils modestes |
| `src/store` | Panier (conservé dans le navigateur) et interface, avec Zustand |
| `src/services` | Seul accès aux données : catalogue, prix, commandes, paiement |
| `blender` | Source des modèles et des photos |
| `legacy` | Ancienne version du site |

L'hébergeur doit renvoyer `index.html` pour toutes les adresses (application monopage).

## Modifier un objet

Les modèles 3D et les photos viennent des mêmes scripts (Blender 5.3 et Python avec Pillow).

```bash
cd blender
blender -b -P studio.py -- shots sac-etoile draft    # aperçu rapide dans out/draft
blender -b -P studio.py -- shots sac-etoile          # photos finales
blender -b -P studio.py -- export sac-etoile         # modèle GLB
blender -b -P studio.py -- scene lagune              # image de campagne
cd .. && npm run assets                              # compresse vers public/
```

Pour utiliser un modèle fait à la main, exportez-le en GLB et nommez `Main` le matériau qui doit changer de couleur.

## Brancher un backend

| À remplacer | Par |
|---|---|
| `services/catalog.ts` | `GET /products`, `GET /collections` |
| `services/orders.ts` | `POST /orders`, `GET /orders/:id` |
| `services/payment.ts` | `POST /payments/session`, qui renvoie l'adresse de paiement du prestataire |
| `services/newsletter.ts` | `POST /newsletter` |

Le catalogue est lu de façon synchrone : le passage à l'API demandera de le charger au démarrage ou d'ajouter des états d'attente dans les pages.
Le schéma PostgreSQL (utilisateurs, rôle admin, produits, stocks, commandes, paiements) est dans `docs/schema.sql`.

Aucun paiement n'est simulé : une commande reste « en attente de paiement ». Seul un webhook vérifié du prestataire doit la passer à « payée ».
