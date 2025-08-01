# Diagraam – Programme du congrès de médecine périnatale

Cette application web propose une consultation interactive du programme des 54èmes Journées Nationales de la Société Française de Médecine Périnatale qui se tiendront à Rennes du 15 au 17 octobre 2025. Elle a été construite sans dépendances externes pour être facilement exécutable sur n’importe quel poste disposant de Node.js.

## Fonctionnalités

* **Liste complète des événements** : toutes les sessions, ateliers, tables rondes et pauses sont chargées depuis un fichier JSON et regroupées par jour.
* **Recherche en plein texte** : un champ de recherche permet de filtrer les événements sur leur titre ou leur description en temps réel.
* **Filtre par jour** : un menu déroulant permet de n’afficher que les événements d’une journée spécifique ou l’ensemble du congrès.
* **Cartes réactives** : chaque événement est présenté sur une carte élégante avec horaires, titre, lieu et description abrégée. Les cœurs en haut à droite permettent de marquer un événement comme « favori » de manière visuelle (pas de persistance des favoris).
* **Interface responsive** : l’application s’adapte à toutes les tailles d’écran grâce à CSS Grid et Flexbox. Le design a été pensé pour un usage mobile comme desktop.

## Structure du projet

```
diagraam/
├── data/
│   └── events.json      # Données structurées du programme
├── public/
│   ├── index.html       # Page principale
│   ├── css/style.css    # Feuilles de style
│   └── js/app.js        # Logique client (fetch, rendu, filtres)
├── server.js            # Serveur HTTP basique (API + fichiers statiques)
└── README.md            # Ce document
```

## Pré‑requis

* **Node.js** : version 14 ou supérieure est recommandée. L’application n’utilise aucun module externe (Express, React, etc.), ce qui la rend compatible avec une installation standard de Node.

## Installation et exécution

1. **Cloner ou copier** le dossier `diagraam` sur votre machine.
2. Ouvrez un terminal dans ce dossier et exécutez :

   ```bash
   node server.js
   ```

   Le serveur démarre par défaut sur le port `3000` et affiche un message dans le terminal : `Diagraam server running at http://localhost:3000/`.

3. **Ouvrez votre navigateur** et rendez‑vous à l’adresse : `http://localhost:3000`. Vous devriez voir l’interface de Diagraam avec les événements du congrès.

4. **Navigation** :
   * Tapez des mots dans le champ de recherche pour filtrer les événements.
   * Sélectionnez un jour dans le menu déroulant pour n’afficher que cette journée.
   * Cliquez sur un cœur pour marquer visuellement un événement comme favori (cette action n’est pas sauvegardée).

## Personnalisation des données

Le fichier `data/events.json` contient la liste des événements sous la forme d’un tableau d’objets. Chaque objet possède les propriétés :

* `id` – identifiant unique
* `date` – date ISO au format `YYYY-MM-DD`
* `day` – nom du jour en français
* `start_time` et `end_time` – heures au format `HH:MM`
* `title` – titre de la session
* `location` – lieu où se déroule l’événement
* `description` – description détaillée ou résumé

Pour ajouter, modifier ou supprimer des événements, mettez à jour ce fichier puis redémarrez le serveur (`Ctrl+C` puis `node server.js`).

## Limites et extensions possibles

* **Favoris persistants** : actuellement, l’icône de cœur n’est qu’un indicateur visuel. On pourrait ajouter un stockage local (LocalStorage) pour mémoriser les favoris.
* **Tri et export** : il serait envisageable d’ajouter un tri par salle ou un export du programme au format PDF/ICS.
* **Service Worker** : pour un fonctionnement hors‑ligne, on pourrait mettre en place un Service Worker qui met en cache les ressources et les données.

## Crédit

Projet réalisé pour démontrer une interface responsive présentant le programme d’un congrès. Les données proviennent du document officiel de la SFMP (`PROGRAMME-SFMP-2025_COMPLET-2.pdf`).