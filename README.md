[![pipeline status](https://git.unistra.fr/nidhoggr-25/str-web/badges/prod/pipeline.svg)](https://git.unistra.fr/nidhoggr-25/str-web/-/commits/prod) [![coverage report](https://git.unistra.fr/nidhoggr-25/str-web/badges/release/coverage.svg)](https://git.unistra.fr/nidhoggr-25/str-web/-/commits/release)

# STR-Web

**STR-Web** (StrasTaRoute Web) est une application web de gestion et de planification d'événements sportifs. Elle permet aux organisateurs de créer, gérer et suivre des événements avec des fonctionnalités avancées de cartographie, de gestion d'équipements de sécurité et de coordination d'équipes.

---

## Table des matières

- [Authentification](#authentification)
- [Gestion des Événements](#gestion-des-événements)
- [Carte Interactive](#carte-interactive)
- [Gestion des Équipements de Sécurité](#gestion-des-équipements-de-sécurité)
- [Gestion des Géométries](#gestion-des-géométries)
- [Points d'Attention](#points-dattention)
- [Timeline des Événements](#timeline-des-événements)
- [Gestion des Équipes](#gestion-des-équipes)
- [Gestion des Employés](#gestion-des-employés)
- [Profil Administrateur](#profil-administrateur)
- [Export des Données](#export-des-données)
- [Synchronisation Mobile](#synchronisation-mobile)

---

## Authentification

### Création de Compte

Lors de la première visite, l'utilisateur doit créer un compte administrateur pour accéder à l'application.

<img src="assets/Auth_Register.png" alt="Page d'inscription" width="800"/>

**Fonctionnalités :**
- Création de compte sécurisée
- Validation des champs (email, mot de passe, etc.)
- Confirmation du mot de passe

### Connexion

Une fois inscrit, l'utilisateur peut se connecter avec ses identifiants.

<img src="assets/Auth_Login.png" alt="Page de connexion" width="800"/>

**Fonctionnalités :**
- Authentification sécurisée
- Session persistante
- Gestion des erreurs de connexion

---

## Gestion des Événements

### Vue d'Ensemble

La page principale affiche la liste complète des événements avec des options avancées de filtrage et de recherche.

<img src="assets/AllDemonstration_Tab.png" alt="Liste des événements" width="800"/>

**Fonctionnalités :**
- Affichage en liste de tous les événements
- Recherche par nom ou date
- Création de nouveaux événements

### Création d'un Nouvel Événement

Un formulaire permet de créer un nouvel événement avec toutes les informations nécessaires.

<img src="assets/AllDemonstration_Creation_Modal.png" alt="Modal de création d'événement" width="400"/>

### Vue Détaillée d'un Événement

Chaque événement dispose d'une page détaillée permettant sa gestion complète.

<img src="assets/Event_Tab.png" alt="Vue détaillée d'un événement" width="800"/>

### Détails de l'Événement

Accès aux informations détaillées de l'événement via le bouton dédié.

<img src="assets/Event_Details_Button.png" alt="Bouton détails événement" width="200"/>

<img src="assets/Event_Details.png" alt="Détails de l'événement" width="400"/>

**Fonctionnalités :**
- Affichage du nom, dates de début et fin
- Description de l'événement
- Statut de l'événement (en cours de planification, etc.)
- Modification des informations
- Suppression de l'événement

<img src="assets/Event_Details_Edit.png" alt="Édition des détails" width="400"/>

---

## Carte Interactive

### Visualisation Cartographique

La carte interactive permet de visualiser et gérer les éléments géographiques de l'événement en temps réel.

<img src="assets/Event_POI.png" alt="Points d'intérêt" width="200"/>

*Points d'intérêt*

<img src="assets/Equipment_Popup.png" alt="Équipements de sécurité" width="200"/>

*Équipements de sécurité*

<img src="assets/Zone.png" alt="Zone sur la carte" width="200"/>
<img src="assets/Course.png" alt="Parcours sur la carte" width="200"/>

*Géométries (zones et parcours)*

**Fonctionnalités :**
- Affichage des POI (Points d'Intérêt)
- Visualisation des équipements de sécurité placés
- Affichage des géométries (tracés de parcours, zones)
- Zoom et navigation fluide
- Recherche géographique

### Barre d'Outils Cartographique

La barre d'outils située à gauche de la carte permet d'interagir avec les différents éléments :

<img src="assets/Toolbar.png" alt="Barre d'outils" width="200"/>

**Outils disponibles :**
- **Retour** : Retourner à la liste des événements
- **Filtrer** : Afficher/masquer les équipements de sécurité
- **Zone** : Dessiner et gérer des zones sur la carte
- **Parcours** : Dessiner et gérer des parcours sur la carte
- **Ajouter un équipement** : Placer des équipements de sécurité
- **Ouvrir la timeline** : Visualiser la chronologie de l'événement
- **Ajouter un point d'attention** : Placer des points d'avertissement sur la carte
- **Équipes** : Gérer les équipes affectées à l'événement
- **Détails de l'événement** : Afficher/modifier les informations de l'événement
- **Exporter en PDF** : Exporter les données de l'événement en PDF
- **Exporter en CSV** : Exporter les données de l'événement en CSV
- **Synchronisation avec QR Code** : Générer un QR code pour synchroniser avec l'application mobile

---

## Gestion des Équipements de Sécurité

### Filtrage des Équipements

Un panneau latéral permet de filtrer et rechercher parmi les différents équipements de sécurité disponibles.

<img src="assets/Filter_Modal.png" alt="Modal de filtrage" width="200"/>

**Fonctionnalités :**
- Recherche par nom d'équipement
- Filtrage par catégorie
- Affichage/masquage sur la carte
- Liste complète des équipements disponibles

### Placement d'Équipements

Les équipements peuvent être placés directement sur la carte de manière intuitive.

<img src="assets/Equipement_Modal_Select.png" alt="Sélection d'équipement" width="200"/>

*Sélection du type d'équipement*

En fonction du type d'équipement sélectionné, des options supplémentaires peuvent être disponibles.

<img src="assets/Equipement_Modal_Barrier.png" alt="Options barrière" width="200"/>
<img src="assets/Equipment_Modal_Car.png" alt="Options véhicule" width="200"/>

*Options spécifiques selon le type d'équipement*

### Visualisation des Équipements Placés

<img src="assets/EquipmentPlacments.png" alt="Équipements placés sur la carte" width="400"/>

*Exemple d'équipements placés sur la carte (barrière et véhicule de police)*

**Fonctionnalités :**
- Placement par clic sur la carte
- Sélection du type d'équipement
- Configuration des options spécifiques
- Suppression d'équipements placés

---

## Gestion des Géométries

### Création de Parcours

L'outil de gestion de parcours permet de dessiner des tracés personnalisés.

<img src="assets/Course_Button.png" alt="Bouton parcours" width="200"/>

*Bouton d'ajout de parcours*

<img src="assets/Course_Modal.png" alt="Modal parcours" width="200"/>

*Modal de configuration du parcours*

<img src="assets/Course_Trace.png" alt="Tracé de parcours" width="800"/>

*Mode tracé de parcours avec calcul automatique de la distance*

**Fonctionnalités :**
- Dessin de lignes (Parcours)
- Modification des tracés existants
- Suppression
- Calcul automatique des distances

### Gestion des Zones

L'outil de gestion de zones permet de définir des zones spécifiques sur la carte.

<img src="assets/Zone_Button.png" alt="Bouton zone" width="200"/>

*Bouton d'ajout de zone*

<img src="assets/Zone_Modal.png" alt="Modal zone" width="200"/>

*Modal de configuration de la zone*

<img src="assets/Zone_Edit.png" alt="Édition de zone" width="400"/>

*Édition d'une zone avec déplacement/suppression des points*

**Fonctionnalités :**
- Dessin de polygones (Zones)
- Modification des zones existantes (déplacement des sommets)
- Suppression des zones ou des points
- Calcul automatique des superficies
- Attribution de noms et descriptions aux zones

---

## Points d'Attention

### Ajout de Points d'Attention

Les points d'attention permettent de signaler des zones sensibles ou des avertissements sur le parcours.

<img src="assets/WarningPoints_Button.png" alt="Bouton points d'attention" width="200"/>

*Bouton d'ajout de point d'attention*

<img src="assets/WarningPoints_Modal.png" alt="Modal point d'attention" width="300"/>

*Modal de création d'un point d'attention*

<img src="assets/WarningPoints_Popup.png" alt="Popup point d'attention" width="200"/>

*Affichage d'un point d'attention sur la carte*

**Fonctionnalités :**
- Placement de points d'avertissement sur la carte
- Ajout d'une description personnalisée
- Visualisation et suppression des points

---

## Timeline des Événements

### Visualisation Temporelle (Gantt)

La timeline offre une vue chronologique de tous les équipements à poser et à retirer.

<img src="assets/Gantt_Button.png" alt="Bouton timeline" width="200"/>

*Bouton d'ouverture de la timeline*

<img src="assets/Gantt_Display.png" alt="Vue Gantt" width="800"/>

*Vue chronologique des équipements avec filtrage temporel*

<img src="assets/Gantt_Modal.png" alt="Modal Gantt" width="300"/>

*Détails d'un équipement dans la timeline*

**Fonctionnalités :**
- Affichage chronologique des équipements à poser et à retirer
- Visualisation des horaires de début et fin
- Filtrage temporel interactif
- Code couleur pour différencier pose/retrait

---

## Gestion des Équipes

### Vue d'Ensemble des Équipes

L'onglet équipes permet de gérer l'ensemble du personnel affecté aux événements.

<img src="assets/Edit_Tab.png" alt="Gestion des équipes" width="600"/>

*Modal de gestion des équipes avec liste des équipes existantes*

**Fonctionnalités :**
- Liste de toutes les équipes
- Création de nouvelles équipes avec nom et membres
- Affichage du nombre d'employés par équipe
- Modification et suppression des équipes

### Modification d'une Équipe

<img src="assets/Team_Edit_Modal.png" alt="Édition d'équipe" width="400"/>

*Modal de modification d'une équipe avec sélection des membres*

**Fonctionnalités :**
- Modification du nom de l'équipe
- Sélection/désélection des employés
- Validation des modifications

---

## Gestion des Employés

### Liste des Employés

La page Personnel permet de gérer l'ensemble des employés disponibles pour les événements.

<img src="assets/Employee_Tab.png" alt="Liste des employés" width="800"/>

**Fonctionnalités :**
- Liste complète des employés
- Recherche par nom
- Ajout de nouveaux employés (prénom et nom)
- Édition et suppression

### Modification d'un Employé

<img src="assets/Employee_Edit.png" alt="Édition employé" width="300"/>

*Modal de modification d'un employé*

---

## Profil Administrateur

### Gestion du Profil

La page Profil permet à l'administrateur de gérer ses informations personnelles.

<img src="assets/Profile_Tab.png" alt="Profil administrateur" width="800"/>

**Fonctionnalités :**
- Affichage du nom d'utilisateur
- Modification du mot de passe (ancien, nouveau, confirmation)
- Suppression du compte

---

## Export des Données

### Planning d'Équipe en PDF

L'application permet d'exporter le planning des équipes au format PDF.

<img src="assets/Team_Planning_PDF.png" alt="Export PDF planning" width="400"/>

*Exemple d'export PDF avec carte et tableau des actions par équipe*

**Contenu de l'export :**
- Carte avec les emplacements des équipements
- Tableau détaillé par équipe avec :
  - Ordre des actions
  - Emplacement
  - Type d'équipement
  - Action (POSE/RETRAIT)
  - Quantité
  - Date et heure

**Formats disponibles :**
- Export PDF (plans, rapports)
- Export CSV (données tabulaires)

---

## Synchronisation Mobile

### QR Code de Synchronisation

La fonctionnalité de synchronisation permet de connecter l'application mobile au système web via un QR code.

<img src="assets/QRCode_Sync.png" alt="QR Code synchronisation" width="300"/>

*QR Code pour synchroniser les données avec l'application mobile*

### QR Code Planning

Un QR code spécifique permet d'accéder au planning d'une équipe sur mobile.

<img src="assets/QRCode_Planning.png" alt="QR Code planning" width="300"/>

*QR Code pour accéder au planning d'une équipe spécifique*

**Fonctionnalités :**
- Génération automatique de QR code unique
- Synchronisation sécurisée avec l'application mobile
- Accès au planning par équipe
- Transfert des données de l'événement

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
