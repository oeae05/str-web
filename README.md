[![pipeline status](https://git.unistra.fr/nidhoggr-25/str-web/badges/prod/pipeline.svg)](https://git.unistra.fr/nidhoggr-25/str-web/-/commits/prod) [![coverage report](https://git.unistra.fr/nidhoggr-25/str-web/badges/release/coverage.svg)](https://git.unistra.fr/nidhoggr-25/str-web/-/commits/release)

# STR-Web

**STR-Web** (StrasTaRoute Web) est une application web de gestion et de planification de manifestations routières. Elle permet aux organisateurs de créer, gérer et suivre des événements avec des fonctionnalités avancées de cartographie, de gestion d'équipements de sécurité et de coordination d'équipes.

---

## Table des matières

- [Authentification](#authentification)
- [Gestion des Manifestations](#gestion-des-manifestations)
- [Carte Interactive](#carte-interactive)
- [Gestion des Équipements de Sécurité](#gestion-des-équipements-de-sécurité)
- [Gestion des Géométries](#gestion-des-géométries)
- [Timeline des Événements](#timeline-des-événements)
- [Gestion des Équipes](#gestion-des-équipes)
- [Export des Données](#export-des-données)
- [Synchronisation Mobile](#synchronisation-mobile)

---

## Authentification

### Création de Compte

Lors de la première visite, l'utilisateur doit créer un compte administrateur pour accéder à l'application.

<img src="assets/SignUp_Page.png" alt="SignUp_Page" width="800"/>

**Fonctionnalités :**
- Création de compte sécurisée
- Validation des champs (email, mot de passe, etc.)
- Confirmation du mot de passe

### Connexion

Une fois inscrit, l'utilisateur peut se connecter avec ses identifiants.

<img src="assets/SignIn_Page.png" alt="SignIn_Page" width="800"/>

**Fonctionnalités :**
- Authentification sécurisée
- Session persistante
- Gestion des erreurs de connexion

---

## Gestion des Manifestations

### Vue d'Ensemble

La page principale affiche la liste complète des manifestations avec des options avancées de filtrage et de recherche.

<img src="assets/Event_List.png" alt="Event_List" width="800"/>

Liste des manifestations avec filtres

**Fonctionnalités :**
- Affichage en liste de toutes les manifestations
- Recherche par nom ou date
- Création de nouvelles manifestations

### Détails d'une Manifestation

Chaque manifestation dispose d'une page détaillée permettant sa gestion complète.

<img src="assets/Event_Detail.png" alt="Event_Detail" width="800"/>

Vue détaillée d'une manifestation

---

## Carte Interactive

### Visualisation Cartographique

La carte interactive permet de visualiser et gérer les éléments géographiques de la manifestation en temps réel.

<img src="assets/Event_POI.png" alt="Event_POI" width="200"/>

Points d'intérêt

<img src="assets/Event_Equipment.png" alt="Event_Equipment" width="200"/>

Equipements de sécurité

<img src="assets/Event_Geometry.png" alt="Event_Geometry" width="400"/>

Géométries

**Fonctionnalités :**
- Affichage des POI (Points d'Intérêt)
- Visualisation des équipements de sécurité placés
- Affichage des géométries (tracés de parcours, zones)
- Zoom et navigation fluide
- Recherche géographique

### Barre d'Outils Cartographique

La barre d'outils située à gauche de la carte permet d'interagir avec les différents éléments :

<img src="assets/Event_Toolbar.png" alt="Event_Toolbar" width="200"/>

Barre d'outils

**Outils disponibles :**
- **Retour** : Retourner à la liste des manifestations
- **Filtrer** : Afficher/masquer les équipements de sécurité
- **Ajouter une géométrie** : Dessiner des tracés ou zones sur la carte
- **Ajouter un équipement** : Placer des équipements de sécurité
- **Ouvrir la timeline** : Visualiser la chronologie de l'événement

---

## Gestion des Équipements de Sécurité

### Filtrage des Équipements

Un panneau latéral permet de filtrer et rechercher parmi les différents équipements de sécurité disponibles.

<img src="assets/Modal_Filter.png" alt="Modal_Filter" width="200"/>

Modal de filtrage des équipements

**Fonctionnalités :**
- Recherche par nom d'équipement
- Filtrage par catégorie
- Affichage/masquage sur la carte
- Liste complète des équipements disponibles

### Placement d'Équipements

Les équipements peuvent être placés directement sur la carte de manière intuitive.

<img src="assets/Modal_Place_Equipment.png" alt="Modal_Place_Equipment" width="200"/>

Modal de placement d'équipement

**Fonctionnalités :**
- Placement par clic sur la carte
- Sélection du type d'équipement
- Suppression d'équipements placés

---

## Gestion des Géométries

### Création de Tracés

L'outil de géométrie permet de dessiner des parcours et définir des zones sur la carte.

<img src="assets/Modal_Add_Geometry.png" alt="Modal_Add_Geometry" width="200"/>
    
Modal d'ajout de géométrie

**Fonctionnalités :**
- Dessin de lignes (parcours, itinéraires)
- Création de polygones (zones de sécurité, périmètres)
- Modification des tracés existants
- Suppression de géométries
- Calcul automatique des distances

---

## Timeline des Événements

### Visualisation Temporelle

La timeline offre une vue chronologique de tous les équipements à poser et à retirer.

<img src="assets/Modal_Timeline.png" alt="Modal_Timeline" width="800"/>

Modal de timeline

**Fonctionnalités :**
- Affichage chronologique des équipements à poser et à retirer
- Visualisation des horaires de début et fin

---

## Gestion des Équipes

### Vue d'Ensemble des Équipes

L'onglet équipes permet de gérer l'ensemble du personnel affecté aux manifestations.

<img src="assets/Team_List.png" alt="Team_List" width="800"/>

Vue d'ensemble de la gestion des équipes

<img src="assets/Team_Detail.png" alt="Team_Detail" width="800"/>
    
Modal de gestion des équipes

<img src="assets/Team_Edit.png" alt="Team_Edit" width="200"/>

Modal de modification d'équipe

**Fonctionnalités :**
- Liste de toutes les équipes
- Affichage des membres par équipe
- Création de nouvelles équipes
- Modification des équipes existantes
- Suppression des équipes

### Gestion des Employés

Chaque équipe peut être gérée en détail avec l'ajout, la modification et la suppression d'employés.

<img src="assets/Employee_List.png" alt="Employee_List" width="800"/>

Gestion détaillée des membres d'équipes

<img src="assets/Employee_Edit.png" alt="Employee_Edit" width="200"/>

Modal de modification d'un employé

**Fonctionnalités :**
- Ajout de nouveaux employés
- Modification des informations (nom, rôle, contact)
- Suppression d'employés

---

## Export des Données

### Options d'Export

L'application permet d'exporter les données des manifestations dans différents formats.

<img src="assets/Export_Buttons.png" alt="Export_Buttons" width="150"/>

Options d'export

<img src="assets/Export_Pdf.png" alt="Export_PDF" width="400"/>

Résultat de l'export PDF

<img src="assets/Export_Csv.png" alt="Export_CSV" width="800"/>

Résultat de l'export CSV

**Formats disponibles :**
- Export PDF (plans, rapports)
- Export CSV (données tabulaires)

**Fonctionnalités :**
- Export complet d'une manifestation et de ses details

---

## Synchronisation Mobile

### QR Code de Synchronisation

La fonctionnalité de synchronisation permet de connecter l'application mobile au système web via un QR code.

<img src="assets/Modal_QRCode.png" alt="Modal_QRCode" width="200"/>

Modal de synchronisation avec QR code

**Fonctionnalités :**
- Génération automatique de QR code unique
- Synchronisation sécurisée avec l'application mobile
- Transfert des données de manifestation
- Mise à jour en temps réel

---

## Installation et Développement

### Prérequis

- Node.js (version 18 ou supérieure)
- npm

### Installation

Voir le fichier [INSTALL.md](INSTALL.md) pour plus de détails.

---

## Technologies Utilisées

- **Framework** : Angular
- **Cartographie** : Leaflet / OpenStreetMap
- **UI Components** : Lucide Icons
- **Styling** : SCSS
- **Backend** : Typescript


