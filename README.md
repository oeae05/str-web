[![pipeline status](https://git.unistra.fr/nidhoggr-25/str-web/badges/prod/pipeline.svg)](https://git.unistra.fr/nidhoggr-25/str-web/-/commits/prod) [![coverage report](https://git.unistra.fr/nidhoggr-25/str-web/badges/release/coverage.svg)](https://git.unistra.fr/nidhoggr-25/str-web/-/commits/release)

# STR-Web

**STR-Web** (StrasTaRoute Web) est une application web de gestion et de planification d'evenements sportifs. Elle permet aux organisateurs de creer, gerer et suivre des evenements avec des fonctionnalites avancees de cartographie, de gestion d'equipements de securite et de coordination d'equipes.

---

## Table des matieres

- [Authentification](#authentification)
- [Gestion des Evenements](#gestion-des-evenements)
- [Carte Interactive](#carte-interactive)
- [Gestion des Equipements de Securite](#gestion-des-equipements-de-securite)
- [Gestion des Geometries](#gestion-des-geometries)
- [Points d'Attention](#points-dattention)
- [Timeline des Evenements](#timeline-des-evenements)
- [Gestion des Equipes](#gestion-des-equipes)
- [Gestion des Employes](#gestion-des-employes)
- [Profil Administrateur](#profil-administrateur)
- [Export des Donnees](#export-des-donnees)
- [Synchronisation Mobile](#synchronisation-mobile)

---

## Authentification

### Creation de Compte

Lors de la premiere visite, l'utilisateur doit creer un compte administrateur pour acceder a l'application.

<img src="assets/Auth_Register.png" alt="Page d'inscription" width="800"/>

**Fonctionnalites :**
- Creation de compte securisee
- Validation des champs (email, mot de passe, etc.)
- Confirmation du mot de passe

### Connexion

Une fois inscrit, l'utilisateur peut se connecter avec ses identifiants.

<img src="assets/Auth_Login.png" alt="Page de connexion" width="800"/>

**Fonctionnalites :**
- Authentification securisee
- Session persistante
- Gestion des erreurs de connexion

---

## Gestion des Evenements

### Vue d'Ensemble

La page principale affiche la liste complete des evenements avec des options avancees de filtrage et de recherche.

<img src="assets/AllDemonstration_Tab.png" alt="Liste des evenements" width="800"/>

**Fonctionnalites :**
- Affichage en liste de tous les evenements
- Recherche par nom ou date
- Creation de nouveaux evenements

### Creation d'un Nouvel Evenement

Un formulaire permet de creer un nouvel evenement avec toutes les informations necessaires.

<img src="assets/AllDemonstration_Creation_Modal.png" alt="Modal de creation d'evenement" width="400"/>

### Vue Detaillee d'un Evenement

Chaque evenement dispose d'une page detaillee permettant sa gestion complete.

<img src="assets/Event_Tab.png" alt="Vue detaillee d'un evenement" width="800"/>

### Details de l'Evenement

Acces aux informations detaillees de l'evenement via le bouton dedie.

<img src="assets/Event_Details_Button.png" alt="Bouton details evenement" width="200"/>

<img src="assets/Event_Details.png" alt="Details de l'evenement" width="400"/>

**Fonctionnalites :**
- Affichage du nom, dates de debut et fin
- Description de l'evenement
- Statut de l'evenement (en cours de planification, etc.)
- Modification des informations
- Suppression de l'evenement

<img src="assets/Event_Details_Edit.png" alt="Edition des details" width="400"/>

---

## Carte Interactive

### Visualisation Cartographique

La carte interactive permet de visualiser et gerer les elements geographiques de l'evenement en temps reel.

<img src="assets/Event_POI.png" alt="Points d'interet" width="200"/>

*Points d'interet*

<img src="assets/Equipment_Popup.png" alt="Equipements de securite" width="200"/>

*Equipements de securite*

<img src="assets/Zone.png" alt="Zone sur la carte" width="200"/>
<img src="assets/Course.png" alt="Parcours sur la carte" width="200"/>

*Geometries (zones et parcours)*

**Fonctionnalites :**
- Affichage des POI (Points d'Interet)
- Visualisation des equipements de securite places
- Affichage des geometries (traces de parcours, zones)
- Zoom et navigation fluide
- Recherche geographique

### Barre d'Outils Cartographique

La barre d'outils situee a gauche de la carte permet d'interagir avec les differents elements :

<img src="assets/Toolbar.png" alt="Barre d'outils" width="200"/>

**Outils disponibles :**
- **Retour** : Retourner a la liste des evenements
- **Filtrer** : Afficher/masquer les equipements de securite
- **Zone** : Dessiner et gerer des zones sur la carte
- **Parcours** : Dessiner et gerer des parcours sur la carte
- **Ajouter un equipement** : Placer des equipements de securite
- **Ouvrir la timeline** : Visualiser la chronologie de l'evenement
- **Ajouter un point d'attention** : Placer des points d'avertissement sur la carte
- **Equipes** : Gerer les equipes affectees a l'evenement
- **Details de l'evenement** : Afficher/modifier les informations de l'evenement
- **Exporter en PDF** : Exporter les donnees de l'evenement en PDF
- **Exporter en CSV** : Exporter les donnees de l'evenement en CSV
- **Synchronisation avec QR Code** : Generer un QR code pour synchroniser avec l'application mobile

---

## Gestion des Equipements de Securite

### Filtrage des Equipements

Un panneau lateral permet de filtrer et rechercher parmi les differents equipements de securite disponibles.

<img src="assets/Filter_Modal.png" alt="Modal de filtrage" width="200"/>

**Fonctionnalites :**
- Recherche par nom d'equipement
- Filtrage par categorie
- Affichage/masquage sur la carte
- Liste complete des equipements disponibles

### Placement d'Equipements

Les equipements peuvent etre places directement sur la carte de maniere intuitive.

<img src="assets/Equipement_Modal_Select.png" alt="Selection d'equipement" width="200"/>

*Selection du type d'equipement*

En fonction du type d'equipement selectionne, des options supplementaires peuvent etre disponibles.

<img src="assets/Equipement_Modal_Barrier.png" alt="Options barriere" width="200"/>
<img src="assets/Equipment_Modal_Car.png" alt="Options vehicule" width="200"/>

*Options specifiques selon le type d'equipement*

### Visualisation des Equipements Places

<img src="assets/EquipmentPlacments.png" alt="Equipements places sur la carte" width="400"/>

*Exemple d'equipements places sur la carte (barriere et vehicule de police)*

**Fonctionnalites :**
- Placement par clic sur la carte
- Selection du type d'equipement
- Configuration des options specifiques
- Suppression d'equipements places

---

## Gestion des Geometries

### Creation de Parcours

L'outil de gestion de parcours permet de dessiner des traces personnalisees.

<img src="assets/Course_Button.png" alt="Bouton parcours" width="200"/>

*Bouton d'ajout de parcours*

<img src="assets/Course_Modal.png" alt="Modal parcours" width="200"/>

*Modal de configuration du parcours*

<img src="assets/Course_Trace.png" alt="Trace de parcours" width="800"/>

*Mode trace de parcours avec calcul automatique de la distance*

**Fonctionnalites :**
- Dessin de lignes (Parcours)
- Modification des traces existants
- Suppression
- Calcul automatique des distances

### Gestion des Zones

L'outil de gestion de zones permet de definir des zones specifiques sur la carte.

<img src="assets/Zone_Button.png" alt="Bouton zone" width="200"/>

*Bouton d'ajout de zone*

<img src="assets/Zone_Modal.png" alt="Modal zone" width="200"/>

*Modal de configuration de la zone*

<img src="assets/Zone_Edit.png" alt="Edition de zone" width="400"/>

*Edition d'une zone avec deplacement/suppression des points*

**Fonctionnalites :**
- Dessin de polygones (Zones)
- Modification des zones existantes (deplacement des sommets)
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

*Modal de creation d'un point d'attention*

<img src="assets/WarningPoints_Popup.png" alt="Popup point d'attention" width="200"/>

*Affichage d'un point d'attention sur la carte*

**Fonctionnalites :**
- Placement de points d'avertissement sur la carte
- Ajout d'une description personnalisee
- Visualisation et suppression des points

---

## Timeline des Evenements

### Visualisation Temporelle (Gantt)

La timeline offre une vue chronologique de tous les equipements a poser et a retirer.

<img src="assets/Gantt_Button.png" alt="Bouton timeline" width="200"/>

*Bouton d'ouverture de la timeline*

<img src="assets/Gantt_Display.png" alt="Vue Gantt" width="800"/>

*Vue chronologique des equipements avec filtrage temporel*

<img src="assets/Gantt_Modal.png" alt="Modal Gantt" width="300"/>

*Details d'un equipement dans la timeline*

**Fonctionnalites :**
- Affichage chronologique des equipements a poser et a retirer
- Visualisation des horaires de debut et fin
- Filtrage temporel interactif
- Code couleur pour differencier pose/retrait

---

## Gestion des Equipes

### Vue d'Ensemble des Equipes

L'onglet equipes permet de gerer l'ensemble du personnel affecte aux evenements.

<img src="assets/Edit_Tab.png" alt="Gestion des equipes" width="600"/>

*Modal de gestion des equipes avec liste des equipes existantes*

**Fonctionnalites :**
- Liste de toutes les equipes
- Creation de nouvelles equipes avec nom et membres
- Affichage du nombre d'employes par equipe
- Modification et suppression des equipes

### Modification d'une Equipe

<img src="assets/Team_Edit_Modal.png" alt="Edition d'equipe" width="400"/>

*Modal de modification d'une equipe avec selection des membres*

**Fonctionnalites :**
- Modification du nom de l'equipe
- Selection/deselection des employes
- Validation des modifications

---

## Gestion des Employes

### Liste des Employes

La page Personnel permet de gerer l'ensemble des employes disponibles pour les evenements.

<img src="assets/Employee_Tab.png" alt="Liste des employes" width="800"/>

**Fonctionnalites :**
- Liste complete des employes
- Recherche par nom
- Ajout de nouveaux employes (prenom et nom)
- Edition et suppression

### Modification d'un Employe

<img src="assets/Employee_Edit.png" alt="Edition employe" width="300"/>

*Modal de modification d'un employe*

---

## Profil Administrateur

### Gestion du Profil

La page Profil permet a l'administrateur de gerer ses informations personnelles.

<img src="assets/Profile_Tab.png" alt="Profil administrateur" width="800"/>

**Fonctionnalites :**
- Affichage du nom d'utilisateur
- Modification du mot de passe (ancien, nouveau, confirmation)
- Suppression du compte

---

## Export des Donnees

### Planning d'Equipe en PDF

L'application permet d'exporter le planning des equipes au format PDF.

<img src="assets/Team_Planning_PDF.png" alt="Export PDF planning" width="400"/>

*Exemple d'export PDF avec carte et tableau des actions par equipe*

**Contenu de l'export :**
- Carte avec les emplacements des equipements
- Tableau detaille par equipe avec :
  - Ordre des actions
  - Emplacement
  - Type d'equipement
  - Action (POSE/RETRAIT)
  - Quantite
  - Date et heure

**Formats disponibles :**
- Export PDF (plans, rapports)
- Export CSV (donnees tabulaires)

---

## Synchronisation Mobile

### QR Code de Synchronisation

La fonctionnalite de synchronisation permet de connecter l'application mobile au systeme web via un QR code.

<img src="assets/QRCode_Sync.png" alt="QR Code synchronisation" width="300"/>

*QR Code pour synchroniser les donnees avec l'application mobile*

### QR Code Planning

Un QR code specifique permet d'acceder au planning d'une equipe sur mobile.

<img src="assets/QRCode_Planning.png" alt="QR Code planning" width="300"/>

*QR Code pour acceder au planning d'une equipe specifique*

**Fonctionnalites :**
- Generation automatique de QR code unique
- Synchronisation securisee avec l'application mobile
- Acces au planning par equipe
- Transfert des donnees de l'evenement

---

## Installation et Developpement

### Prerequis

- Node.js (version 18 ou superieure)
- npm

### Installation

Voir le fichier [INSTALL.md](INSTALL.md) pour plus de details.

---

## Technologies Utilisees

- **Framework** : Angular
- **Cartographie** : Leaflet / OpenStreetMap
- **UI Components** : Lucide Icons
- **Styling** : SCSS
- **Backend** : Typescript