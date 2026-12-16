# Notes de cours

Notes de cours d'école d'ingénieur (mathématiques, sciences de l'ingénieur, informatique), publiées sous forme de site [Docusaurus](https://docusaurus.io) sur **[docs.eliott-roussille.fr](https://docs.eliott-roussille.fr)**.

> Ces notes ont été rédigées par un étudiant pour ses propres besoins d'apprentissage. Ce ne sont pas des documents officiels et elles peuvent contenir des erreurs.

## Contenu

### Mathématiques

| Cours                                 | Fichier                                          |
| ------------------------------------- | ------------------------------------------------ |
| Algèbre                               | `site/docs/maths/algebra.md`                     |
| Outils mathématiques pour l'ingénieur | `site/docs/maths/math-tools.md`                  |
| Dérivation et intégration             | `site/docs/maths/differentiation-integration.md` |
| Espaces vectoriels                    | `site/docs/maths/vectorial-spaces.md`            |
| Espaces euclidiens                    | `site/docs/maths/euclidean-spaces.md`            |
| Analyse à plusieurs variables         | `site/docs/maths/multivariable-analysis.md`      |
| Réduction d'endomorphismes            | `site/docs/maths/rde.md`                         |
| Séries                                | `site/docs/maths/series.md`                      |
| Calcul intégral                       | `site/docs/maths/integral-calculus.md`           |
| Probabilités                          | `site/docs/maths/probability.md`                 |
| Probabilités avancées                 | `site/docs/maths/advanced-probability.md`        |
| Statistiques                          | `site/docs/maths/statistics.md`                  |
| Formulaire                            | `site/docs/maths/formulary.md`                   |

### Sciences de l'ingénieur

| Cours                                    | Fichier                                                           |
| ---------------------------------------- | ----------------------------------------------------------------- |
| Mécanique I - Statique                   | `site/docs/engineering-science/meca-i-static.md`                  |
| Mécanique II - Dynamique                 | `site/docs/engineering-science/meca-ii-dynamics.md`               |
| Résistance des matériaux                 | `site/docs/engineering-science/strength-of-materials.md`          |
| Automatique et asservissements           | `site/docs/engineering-science/automatic-control.md`              |
| Thermodynamique                          | `site/docs/engineering-science/thermodynamics.md`                 |
| Transferts thermiques                    | `site/docs/engineering-science/heat-transfer.md`                  |
| Mécanique des fluides et thermodynamique | `site/docs/engineering-science/fluid-mechanics-thermodynamics.md` |
| Électricité                              | `site/docs/engineering-science/electricity.md`                    |
| Électronique                             | `site/docs/engineering-science/electronics.md`                    |
| Électromagnétisme                        | `site/docs/engineering-science/electromagnetism.md`               |

### Informatique

| Cours                                        | Fichier                                        |
| -------------------------------------------- | ---------------------------------------------- |
| Architecture                                 | `site/docs/it/architecture.md`                 |
| Machine learning                             | `site/docs/it/machine-learning.md`             |
| Network Architecture                         | `site/docs/it/network-architecture.md`         |
| Securing Embedded Software                   | `site/docs/it/securing-embedded-software.md`   |
| Écrire des maths en LaTeX                    | `site/docs/learning-materials/latex.md`        |
| Tests unitaires (exemples en C# avec MSTest) | `site/docs/learning-materials/unit-testing.md` |

## Structure du dépôt

```text
.
├── site/                      # Site Docusaurus
│   ├── docs/                  # Notes de cours (Markdown)
│   │   ├── maths/
│   │   ├── engineering-science/
│   │   ├── it/
│   │   ├── learning-materials/
│   │   └── tags.yml           # Déclaration des tags
│   ├── static/assets/docs/    # Images des notes, un dossier par cours
│   ├── sidebars.ts            # Ordre et catégories de la barre latérale
│   └── docusaurus.config.ts
├── docker/Dockerfile          # Build Node puis nginx sans privilèges (config. nginx incluse)
├── docker-compose.yml         # Lancement de l'image publiée sur le serveur
├── Caddyfile                  # Reverse proxy HTTPS
└── .github/workflows/         # CI : build, push et déploiement
```

## Développement local

Prérequis : Node.js 20 ou plus (minimum exigé par Docusaurus 3.9 ; Node 20 n'étant plus maintenu, préférer 22 ou 24) et [pnpm](https://pnpm.io).

```shell
cd site
pnpm install
pnpm start    # serveur de développement sur http://localhost:3000
pnpm build    # build de production dans site/build
pnpm serve    # prévisualisation du build
```

## Ajouter ou modifier une note

1. Créer le fichier dans le dossier de la matière (`site/docs/maths/`, `site/docs/engineering-science/`, …). Nom de fichier en anglais et en `kebab-case` (par exemple `math-tools.md`), comme le slug ; c'est aussi l'identifiant à utiliser dans `site/sidebars.ts`.
2. Commencer par le frontmatter :

   ```yaml
   ---
   title: Nom du cours
   description: Notes de cours sur …
   slug: nom-du-fichier
   tags: [lecture notes, A1, maths, analysis]
   last_update:
     date: AAAA-MM-JJ
     author: Eliott A. Roussille
   ---
   ```

   Tout nouveau tag doit être déclaré dans `site/docs/tags.yml`.

3. Si le cours en prolonge un autre, l'indiquer en tête : `Ce cours s'appuie sur [les notes de …](fichier.md)`.
4. Structurer le contenu en `## Chapitre N : Titre`, puis `###` pour les sous-parties.
5. Utiliser les admonitions Docusaurus avec un titre entre crochets :

   | Contenu                      | Syntaxe               |
   | ---------------------------- | --------------------- |
   | Définition, théorème, preuve | `:::note[Définition]` |
   | Méthode, critère, astuce     | `:::tip[Méthode]`     |
   | Exemple                      | `:::info[Exemple]`    |
   | Mise en garde                | `:::caution`          |

6. Écrire les maths en LaTeX (rendu KaTeX) : `$…$` en ligne, `$$…$$` sur des lignes séparées pour les blocs. Les unités et le texte en mode math passent par `\text{…}`.
7. Placer les images dans `site/static/assets/docs/<Nom du cours>/` et les insérer avec :

   ```html
   <img src="/assets/docs/Nom du cours/image.png" alt="Description" width="450" />
   ```

8. Ajouter la page dans `site/sidebars.ts`, puis vérifier avec `pnpm build` (aucun avertissement KaTeX ni tag non déclaré).

## Déploiement

Chaque push sur `main` déclenche `.github/workflows/build-and-deploy.yml` :

1. construction de l'image Docker (`docker/Dockerfile`, cible `serve`) et publication sur `ghcr.io/aust-1/documentation`, étiquetée par le SHA du commit (et `latest` pour `main`) ;
2. connexion SSH au compte `gh-deploy` du serveur, avec une clé bridée à une seule commande, `sudo opt-deploy documentation` : le serveur avance ce sous-module, tire la nouvelle image et attend le healthcheck (mécanisme : `docs/ci-deploy.md` du dépôt opt) ;
3. vérification : le site publie le commit dont il est construit (`/revision.txt`), et le job échoue si `https://docs.eliott-roussille.fr/revision.txt` ne renvoie pas le SHA déployé.

Secrets du dépôt : `VPS_HOST`, `VPS_SSH_KEY` (clé dédiée, autorisée par `deploy-install.sh --key documentation`) et `VPS_KNOWN_HOSTS`. L'image étant privée, le serveur doit pouvoir la tirer : soit rendre le paquet public (GitHub → Packages → documentation → Package settings), soit, une fois en root sur le serveur, `docker login ghcr.io -u aust-1` avec un jeton limité à `read:packages`. À la main, sur le serveur : `sudo opt-deploy documentation`.

Sur le serveur, `docker-compose.yml` lance l'image sur le réseau `proxy` (nginx sans privilèges sur le port 8080, système de fichiers en lecture seule), et Caddy (`Caddyfile`) sert le site en HTTPS sur `docs.eliott-roussille.fr`. L'image utilisée est `ghcr.io/aust-1/documentation:${DOCS_TAG:-latest}` : `DOCS_TAG`, exporté au déploiement avec le SHA du commit déployé, relie la version en service à un commit ; sans lui, c'est `latest`.

### Revenir à une version précédente

Chaque commit de `main` a son image sur GHCR, étiquetée par son SHA.

- Correction durable : `git revert` du commit fautif sur `main` ; le workflow reconstruit et redéploie.
- Retour immédiat, en root sur le serveur, depuis le dépôt opt : `DOCS_TAG=<sha d'un commit précédent> scripts/app-deploy.sh documentation` (tire l'étiquette, relance le conteneur et attend le healthcheck). Le prochain déploiement repasse sur le dernier commit de `main`.
- Contrôle : `curl https://docs.eliott-roussille.fr/revision.txt` affiche le commit servi ; sur le serveur, `docker inspect --format '{{ index .Config.Labels "org.opencontainers.image.revision" }}'` sur le conteneur donne le même SHA.

## Licence

[MIT](LICENSE) © Eliott A. Roussille
