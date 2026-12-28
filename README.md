# HA Flexfr Dashboard Header

Header illustré et animé pour la page d'accueil d'un dashboard Home Assistant.

De jour :

![Header de jour, volet à moitié ouvert et salon allumé](docs/jour.png)

De nuit, lampes allumées et porte ouverte :

![Header de nuit, lampes allumées et porte ouverte](docs/nuit.png)

Sous la pluie :

![Header sous la pluie](docs/pluie.png)

Sous la neige :

![Header sous la neige](docs/neige.png)

Sur téléphone :

![Les quatre mêmes scènes sur téléphone](docs/telephone.png)

Le header remplace la barre du haut du dashboard. Il montre une maison en 3D qui suit vos équipements.

Il se replie en barre fine quand la page défile. Les onglets, la recherche, l'assistant, le menu et le mode édition restent ceux de Home Assistant.

Testé avec Home Assistant 2026.2.3. La version 0.3.0 l'a aussi été avec 2026.12.3.

## Données affichées

| Donnée | Entité | Dans le header |
|---|---|---|
| Date et heure | aucune | Sous le titre |
| Température extérieure | `temperature` | Sous le titre, avec l'unité du capteur |
| Lampes | `lights` | Chaque fenêtre s'éclaire avec sa lampe. Le nombre de lampes allumées s'affiche sous le titre |
| Volet | `shutter` | Il descend sur la baie vitrée à sa vraie position |
| Porte d'entrée | `door` | Elle s'ouvre sur le dessin, et une pastille indique « Porte ouverte » en rouge ou « Porte fermée » |
| Soleil | `sun.sun`, lu automatiquement | Couleur du ciel, position du soleil ou de la lune, étoiles la nuit |
| Météo | `weather` | Ciel dégagé, nuages, pluie ou neige |

Quand la place manque, comme sur téléphone, la date puis le nombre de lampes disparaissent du sous-titre.

Une entité absente ou indisponible n'affiche aucune valeur : son élément reste au repos.

## Installation

### Home Assistant 2026.11 ou plus récent

HACS est maintenant intégré à Home Assistant sous le nom de Marketplace.

1. Ouvrez **Paramètres > Marketplace**.
2. En haut à droite, choisissez l'ajout par lien GitHub (« Add from link » en anglais). Home Assistant peut vous demander de connecter GitHub.
3. Collez `https://github.com/FR-FVAUTIER/ha-flexfr-dashboard-header`. Si un type est demandé, choisissez **Dashboard**.
4. Ouvrez **HA Flexfr Dashboard Header** dans la liste, puis installez-le.
5. Rechargez la page du navigateur.

### Versions plus anciennes, avec HACS

1. Ouvrez **HACS**, puis le menu à trois points et **Dépôts personnalisés**.
2. Collez `https://github.com/FR-FVAUTIER/ha-flexfr-dashboard-header` avec le type **Dashboard**.
3. Ouvrez **HA Flexfr Dashboard Header**, téléchargez-le, puis rechargez la page du navigateur.

### Si une ancienne version du header est installée

Le header s'appelait **FVA Header** (dépôt `ha-project`), puis **HA Header Card** (dépôt `ha-header-card`). Une seule copie doit être chargée.

1. Dans Marketplace (ou HACS), supprimez **FVA Header** et **HA Header Card**, si vous les y trouvez.
2. Installez **HA Flexfr Dashboard Header** comme ci-dessus.
3. Rechargez la page, ou fermez puis rouvrez l'application du téléphone.

Dans la configuration du dashboard, remplacez ensuite le mot `fva_header:` par `flexfr-dashboard-header:`. L'ancien nom n'est plus lu : sans ce changement, le header ne s'affiche pas. Le reste du bloc ne change pas. La maison est toujours en 3D : une ligne `style:` déjà présente est ignorée, vous pouvez la retirer.

## Configuration

Ouvrez votre dashboard, passez en mode édition, puis choisissez **menu à trois points > Éditeur de configuration brute**. Ajoutez `flexfr-dashboard-header:` tout en haut, au même niveau que `views:`, avec vos propres entités :

```yaml
flexfr-dashboard-header:
  title: Home
  height: 130
  height_phone: 110
  weather: weather.maison
  temperature: sensor.temperature_exterieure
  lights:
    living_room: light.salon
    kitchen: light.cuisine
    bedroom: light.chambre
    entrance: light.entree
  shutter: cover.volet_salon
  door: binary_sensor.porte_entree
views:
  # vos pages, inchangées
```

Toutes les options sont facultatives. `flexfr-dashboard-header: {}` suffit pour afficher la maison.

| Option | Défaut | Rôle |
|---|---|---|
| `title` | titre du dashboard | Texte affiché à gauche |
| `height` | `130` | Hauteur de l'illustration, de 80 à 260 px. Sur téléphone, jusqu'à 30 px s'ajoutent pour loger la maison sous le titre. L'illustration ne dépasse jamais 35 % de la hauteur de l'écran, ou 25 % sur un téléphone couché, avec un minimum de 80 px |
| `height_phone` | | Hauteur sur téléphone, droit ou couché, de 80 à 260 px. Elle remplace `height` sur ces écrans et n'est pas agrandie |
| `collapse_on_scroll` | `true` | Repli en barre fine au défilement |
| `animation` | `true` | `false` arrête toutes les animations |
| `weather` | | Entité météo |
| `temperature` | | Capteur de température extérieure |
| `lights` | | Lampes : `living_room`, `kitchen`, `bedroom`, `entrance` |
| `shutter` | | Volet de la baie vitrée. Sans position connue, il est dessiné ouvert ou fermé |
| `door` | | Capteur de la porte d'entrée. Un clic sur la pastille ouvre son détail |

Pour retirer le header, supprimez le bloc `flexfr-dashboard-header:`.

## Limite connue

Home Assistant n'a pas de réglage officiel pour remplacer cette barre. Une mise à jour de Home Assistant peut donc demander une correction du header.

## Développement

```sh
npm ci
npm run check   # types
npm test        # calculs : états, ciel, volet
npm run build   # produit dist/ha-flexfr-dashboard-header.js
```

`dist/ha-flexfr-dashboard-header.js` est versionné, car c'est le fichier que HACS installe.
