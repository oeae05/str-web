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

![SignUp_Page](assets/SignUp_Page.png)

**Fonctionnalités :**
- Création de compte sécurisée
- Validation des champs (email, mot de passe, etc.)
- Confirmation du mot de passe

### Connexion

Une fois inscrit, l'utilisateur peut se connecter avec ses identifiants.

![SignIn_Page](assets/SignIn_Page.png)

**Fonctionnalités :**
- Authentification sécurisée
- Session persistante
- Gestion des erreurs de connexion

---

## Gestion des Manifestations

### Vue d'Ensemble

La page principale affiche la liste complète des manifestations avec des options avancées de filtrage et de recherche.

![Manifestations_List_Placeholder](assets/manifestations_list_placeholder.png)
*Placeholder : Liste des manifestations avec filtres*

**Fonctionnalités :**
- Affichage en liste de toutes les manifestations
- Recherche par nom ou date
- Création de nouvelles manifestations

### Détails d'une Manifestation

Chaque manifestation dispose d'une page détaillée permettant sa gestion complète.

![Manifestation_Details_Placeholder](assets/manifestation_details_placeholder.png)
*Placeholder : Vue détaillée d'une manifestation*

---

## Carte Interactive

### Visualisation Cartographique

La carte interactive permet de visualiser et gérer les éléments géographiques de la manifestation en temps réel.

![Interactive_Map_Placeholder](assets/interactive_map_placeholder.png)
*Placeholder : Carte interactive avec équipements et géométries*

**Fonctionnalités :**
- Affichage des POI (Points d'Intérêt)
- Visualisation des équipements de sécurité placés
- Affichage des géométries (tracés de parcours, zones)
- Zoom et navigation fluide
- Recherche géographique

### Barre d'Outils Cartographique

La barre d'outils située à gauche de la carte permet d'interagir avec les différents éléments :

![Map_Toolbar_Placeholder](assets/map_toolbar_placeholder.png)
*Placeholder : Barre d'outils de la carte*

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

![Equipment_Filter_Placeholder](assets/equipment_filter_placeholder.png)
*Placeholder : Panneau de filtrage des équipements*

**Fonctionnalités :**
- Recherche par nom d'équipement
- Filtrage par catégorie
- Affichage/masquage sur la carte
- Liste complète des équipements disponibles

### Placement d'Équipements

Les équipements peuvent être placés directement sur la carte de manière intuitive.

![Place_Equipment_Placeholder](assets/place_equipment_placeholder.png)
*Placeholder : Modal de placement d'équipement*

**Fonctionnalités :**
- Placement par clic sur la carte
- Sélection du type d'équipement
- Suppression d'équipements placés

---

## Gestion des Géométries

### Création de Tracés

L'outil de géométrie permet de dessiner des parcours et définir des zones sur la carte.

![Add_Geometry_Placeholder](assets/add_geometry_placeholder.png)
*Placeholder : Panneau d'ajout de géométrie*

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

![Timeline_Placeholder](assets/timeline_placeholder.png)
*Placeholder : Timeline interactive de l'événement*

**Fonctionnalités :**
- Affichage chronologique des équipements à poser et à retirer
- Visualisation des horaires de début et fin

---

## Gestion des Équipes

### Vue d'Ensemble des Équipes

L'onglet équipes permet de gérer l'ensemble du personnel affecté aux manifestations.

![Teams_Overview_Placeholder](assets/teams_overview_placeholder.png)
*Placeholder : Vue d'ensemble de la gestion des équipes*

**Fonctionnalités :**
- Liste de toutes les équipes
- Affichage des membres par équipe
- Création de nouvelles équipes
- Modification des équipes existantes
- Suppression des équipes

### Gestion des Membres

Chaque équipe peut être gérée en détail avec l'ajout, la modification et la suppression de membres.

![Team_Members_Placeholder](assets/team_members_placeholder.png)
*Placeholder : Gestion détaillée des membres d'équipe*

**Fonctionnalités :**
- Ajout de nouveaux membres
- Modification des informations (nom, rôle, contact)
- Suppression de membres

---

## Export des Données

### Options d'Export

L'application permet d'exporter les données des manifestations dans différents formats.

![Export_Options_Placeholder](assets/export_options_placeholder.png)
*Placeholder : Options d'export disponibles*

**Formats disponibles :**
- Export PDF (plans, rapports)
- Export CSV (données tabulaires)

**Fonctionnalités :**
- Export complet d'une manifestation et de ses details

---

## Synchronisation Mobile

### QR Code de Synchronisation

La fonctionnalité de synchronisation permet de connecter l'application mobile au système web via un QR code.

![QR_Code_Sync_Placeholder](assets/qr_code_sync_placeholder.png)
*Placeholder : Modal de synchronisation avec QR code*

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
