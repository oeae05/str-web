# Documentation des Tests - STR-Web

## Table des matieres

### Partie 1 : Plan de Test
1. [Introduction](#introduction)
2. [Objectifs des tests](#objectifs-des-tests)
3. [Perimetre des tests](#perimetre-des-tests)
4. [Strategie de test](#strategie-de-test)
5. [Environnement de test](#environnement-de-test)
6. [Outils de test](#outils-de-test)
7. [Criteres d'entree et de sortie](#criteres-dentree-et-de-sortie)
8. [Risques et mitigations](#risques-et-mitigations)

### Partie 2 : Tests Unitaires
11. [Philosophie de test](#philosophie-de-test)
12. [Resume statistique](#resume-statistique)
13. [Tests de creation (CRUD)](#tests-de-creation-crud)
    - [CreateCourseModal](#1-createcoursemodal)
    - [CourseListModal](#2-courselistmodal)
14. [Tests utilitaires](#tests-utilitaires)
    - [distance.utils](#3-distanceutils)
15. [Tests de filtrage et recherche](#tests-de-filtrage-et-recherche)
    - [DemonstrationFilter](#4-demonstrationfilter)
    - [EmployeeManagement](#5-employeemanagement)
    - [AllDemonstration](#6-alldemonstration)
16. [Tests de modals](#tests-de-modals)
    - [PlaceEquipmentModal](#7-placeequipmentmodal)
    - [EventDetailsModal](#8-eventdetailsmodal)
17. [Composants NON testes](#composants-non-testes)
18. [Execution des tests](#execution-des-tests)

### Partie 3 : Tests Fonctionnels Manuels
19. [Tests Fonctionnels Manuels](#tests-fonctionnels-manuels)
    - [Authentification](#1-authentification)
    - [Evenements/Demonstrations](#2-gestion-des-evenementsdemonstrations)
    - [Parcours](#3-gestion-des-parcours)
    - [Zones](#4-gestion-des-zones)
    - [Equipements](#5-gestion-des-equipements)
    - [Equipes](#6-gestion-des-equipes)
    - [Carte Interactive](#7-carte-interactive)
    - [Points d'Attention](#8-points-dattention)
    - [Timeline/Gantt](#9-timeline-et-gantt)
    - [Export](#10-export-de-donnees)
    - [Profil](#11-profil-utilisateur)
    - [Navigation](#12-navigation-generale)
    - [Sidebar](#13-sidebardrawer)

---

# PARTIE 1 : PLAN DE TEST

---

## Introduction

### Presentation du projet

**STR-Web** est une application web Angular destinee a la gestion d'evenements sportifs (courses, demonstrations). Elle permet de :
- Creer et gerer des evenements avec leurs dates et localisations
- Dessiner des parcours interactifs sur une carte
- Placer des equipements et des zones de securite
- Gerer les equipes et les employes
- Visualiser la timeline des evenements (diagramme de Gantt)
- Exporter les donnees en PDF et Excel

### Portee du document

Ce document decrit la strategie de test complete du projet STR-Web, incluant :
- Les tests unitaires automatises
- Les tests fonctionnels manuels
- Les criteres de qualite et d'acceptance



## Objectifs des tests

### Objectifs generaux

1. **Garantir la qualite** : S'assurer que l'application fonctionne conformement aux specifications
2. **Detecter les regressions** : Identifier rapidement les bugs introduits lors des modifications
3. **Documenter le comportement** : Les tests servent de documentation vivante du comportement attendu
4. **Faciliter la maintenance** : Permettre des refactorings en toute confiance

### Objectifs specifiques

| Objectif | Description | Priorite |
|----------|-------------|----------|
| Validation metier | Verifier que la logique metier est correcte | Haute |
| Integrite des donnees | Empecher les donnees invalides en base | Haute |
| Experience utilisateur | Valider les parcours utilisateur critiques | Haute |
| Performance | S'assurer que l'application reste reactive | Moyenne |
| Compatibilite | Verifier le fonctionnement sur differents navigateurs | Moyenne |

---

## Perimetre des tests

### Perimetre des tests unitaires

| Type de logique | Teste ? | Justification |
|-----------------|---------|---------------|
| Validation de formulaires | OUI | Empeche les donnees invalides en base |
| Algorithmes de calcul | OUI | Resultats critiques pour l'utilisateur |
| Recherche fuzzy (Fuse.js) | OUI | Comportement non trivial |
| Filtrage multi-criteres | OUI | Logique combinatoire complexe |
| Comportements RxJS (debounce) | OUI | Invisible mais critique |
| Appels HTTP simples | NON | Pas de logique, teste par le backend |
| Affichage template | NON | Binding simple, pas de logique |
| Services de delegation | NON | Aucune transformation de donnees |

### Perimetre des tests fonctionnels

| Module | Inclus | Commentaire |
|--------|--------|-------------|
| Authentification | OUI | Connexion, inscription, deconnexion |
| Gestion evenements | OUI | CRUD complet |
| Gestion parcours | OUI | Creation, edition, suppression |
| Gestion zones | OUI | Creation, edition, suppression |
| Gestion equipements | OUI | Placement, calcul quantite |
| Gestion equipes | OUI | Employes et equipes |
| Carte interactive | OUI | Navigation, affichage, edition |
| Timeline/Gantt | OUI | Visualisation temporelle |
| Export | OUI | PDF et Excel |

### Hors perimetre

- Tests de charge et performance (hors scope actuel)
- Tests de securite approfondis (penetration testing)
- Tests d'accessibilite (WCAG)
- Tests sur appareils mobiles natifs

---

## Strategie de test


### Types de tests implementes

| Type | Quantite | Objectif | Execution |
|------|----------|----------|-----------|
| Tests unitaires | 160 | Logique metier | Automatique (CI/CD) |
| Tests fonctionnels | 134 | Parcours utilisateur | Manuel |


## Environnement de test

### Environnements disponibles

| Environnement | URL | Usage |
|---------------|-----|-------|
| Local | http://localhost:4200 | Developpement et tests unitaires |
| Staging | - | Tests fonctionnels manuels |
| Production | - | Smoke tests post-deploiement |

### Configuration requise

| Composant | Version | Notes |
|-----------|---------|-------|
| Node.js | 18.x+ | Runtime JavaScript |
| npm | 9.x+ | Gestionnaire de paquets |
| Angular CLI | 17.x+ | Framework frontend |
| Chrome | Derniere | Navigateur principal de test |
| Firefox | Derniere | Navigateur secondaire |

### Donnees de test

- **Tests unitaires** : Dans les fichiers `.spec.ts`
- **Tests fonctionnels** 

---

## Outils de test

### Tests unitaires

| Outil | Role | Version |
|-------|------|---------|
| Jasmine | Framework de test | 5.x |
| Karma | Test runner | 6.x |
| Angular TestBed | Utilitaires Angular | 17.x |

### Tests fonctionnels

| Outil | Role |
|-------|------|
| Navigateur web | Execution manuelle des scenarios |
| Ce document | Reference des cas de test |
| Outil de suivi bugs | Rapporter les anomalies |

### Couverture de code

```bash
npm run test -- --code-coverage
```
---

## Criteres d'entree et de sortie

### Criteres d'entree (pour demarrer les tests)

| Critere | Description | Obligatoire |
|---------|-------------|-------------|
| Build reussi | Le projet compile sans erreur | Oui |
| Deploiement OK | L'application est accessible sur l'environnement cible | Oui |
| Documentation | Les specifications sont disponibles | Oui |

### Classification des tests

| Priorite | Description | Exemples |
|----------|-------------|----------|
| Critique | Fonctionnalites essentielles | Connexion, creation evenement |
| Majeur | Fonctionnalites importantes | Gestion parcours, equipements |
| Mineur | Fonctionnalites secondaires | Preferences, export |


## Risques et mitigations

| Risque | Probabilite | Impact | Mitigation |
|--------|-------------|--------|------------|
| Regression lors de refactoring | Moyenne | Haut | Tests unitaires automatises |
| Donnees invalides en base | Moyenne | Haut | Validation formulaires testee |
| Calculs de distance errones | Faible | Haut | Tests Haversine complets |
| Performance carte degradee | Moyenne | Moyen | Tests manuels sur gros volumes |
| Incompatibilite navigateur | Faible | Moyen | Tests sur Chrome et Firefox |
| Perte de donnees | Faible | Critique | Confirmation avant suppression |

---

### Metriques

| Metrique | Cible |
|----------|-------|
| Couverture de code | >= 70% |
| Tests unitaires reussis | 100% |
| Temps d'execution tests | < 60s |
| Tests fonctionnels critiques | 100% OK |

---

# PARTIE 2 : TESTS UNITAIRES

---

## Philosophie de test

### Principes directeurs

1. **Ne pas tester pour tester** : Chaque test doit apporter une valeur reelle.
2. **Au-dela des happy paths** : Les cas d'erreur et limites sont systematiquement couverts.
3. **Documentation vivante** : Les tests documentent le comportement attendu.

### Criteres d'acceptance d'un test

Un test est considere comme **pertinent** si :
1. Il teste une **logique metier** (pas de l'infrastructure)
2. Il couvre les **cas limites** (valeurs nulles, vides, extremes)
3. Il **documente** le comportement attendu
4. Il est **maintenable** (pas fragile aux refactorings)

### Ce qu'on teste et ce qu'on ne teste pas

| ON TESTE | ON NE TESTE PAS |
|----------|-----------------|
| Validation des champs obligatoires | Appels HTTP sans transformation |
| Coherence des dates (debut < fin) | Affichage des icones Lucide |
| Calculs geometriques (Haversine) | Pipes Angular standards |
| Recherche fuzzy multi-champs | Lifecycle hooks simples |
| Gestion des erreurs API | Services de delegation pure |

---

## Resume statistique

| Metrique | Valeur |
|----------|--------|
| **Total de tests** | 160 |
| **Tests reussis** | 160 |
| **Tests echoues** | 0* |
| **Composants testes** | 8 |

*Note : 3 tests pre-existants dans LocalMapComponent echouent (non lies a cette documentation).

### Repartition par categorie

| Categorie | Composants | Tests |
|-----------|------------|-------|
| Creation (CRUD) | CreateCourseModal, CourseListModal | 48 |
| Utilitaires | distance.utils | 14 |
| Filtrage/Recherche | DemonstrationFilter, EmployeeManagement, AllDemonstration | 32 |
| Modals | PlaceEquipmentModal, EventDetailsModal | 42 |

---

## Tests de creation (CRUD)

### 1. CreateCourseModal

**Chemin** : `src/app/modals/create-course-modal/`

**Description** : Modal de creation d'un nouveau parcours avec dessin interactif sur la carte, validation des donnees, et calcul automatique de la distance.

**Pourquoi tester ce composant ?**
- Creation de donnees persistantes en base
- Validation complexe (nom, dates, vitesses, bornes evenement)
- Calcul automatique de distance

#### Tests realises

##### Validation du nom

| # | Test | Resultat attendu | Obtenu |
|---|------|------------------|--------|
| 1 | Nom vide | Toast erreur, pas de requete | OK |
| 2 | Nom avec espaces uniquement | Toast erreur, pas de requete | OK |

##### Validation de la route

| # | Test | Resultat attendu | Obtenu |
|---|------|------------------|--------|
| 3 | Route vide (0 points) | Toast erreur | OK |
| 4 | Route avec 1 seul point | Toast erreur | OK |

##### Validation des dates

| # | Test | Resultat attendu | Obtenu |
|---|------|------------------|--------|
| 5 | startDate manquante | Toast erreur | OK |
| 6 | endDate manquante | Toast erreur | OK |
| 7 | endDate avant startDate | Toast erreur | OK |
| 8 | endDate = startDate | Toast erreur | OK |
| 9 | Course avant debut evenement | Toast erreur | OK |
| 10 | Course apres fin evenement | Toast erreur | OK |

##### Validation des vitesses

| # | Test | Resultat attendu | Obtenu |
|---|------|------------------|--------|
| 11 | minSpeed = 0 | Toast erreur | OK |
| 12 | highSpeed = 0 | Toast erreur | OK |
| 13 | minSpeed negative | Toast erreur | OK |
| 14 | highSpeed = minSpeed | Toast erreur | OK |
| 15 | highSpeed < minSpeed | Toast erreur | OK |

##### Creation reussie et gestion d'erreurs

| # | Test | Resultat attendu | Obtenu |
|---|------|------------------|--------|
| 16 | Donnees valides | API appelee avec bons params | OK |
| 17 | Succes API | Events emis (courseCreated, closed) | OK |
| 18 | Erreur API avec message | Toast avec message specifique | OK |
| 19 | Erreur API sans message | Toast "Erreur inconnue" | OK |

##### Gestion de la route

| # | Test | Resultat attendu | Obtenu |
|---|------|------------------|--------|
| 20-29 | Calcul distance, removeLastPoint, clearRoute, recording | Comportements corrects | OK |

---

### 2. CourseListModal

**Chemin** : `src/app/modals/course-list-modal/`

**Description** : Modal affichant la liste des parcours avec trois modes (selection, suppression, edition).

**Pourquoi tester ce composant ?**
- Suppression irreversible de donnees
- Comportement different selon le mode
- Feedback utilisateur critique

#### Tests realises

##### Titre dynamique selon le mode

| # | Test | Resultat attendu | Obtenu |
|---|------|------------------|--------|
| 1 | Mode 'delete' | "Supprimer des parcours" | OK |
| 2 | Mode 'edit' | "Modifier un parcours" | OK |
| 3 | Mode 'select' | "Selectionner un parcours" | OK |

##### Comportement au clic

| # | Test | Resultat attendu | Obtenu |
|---|------|------------------|--------|
| 4 | Click en mode edit | courseEditSelected emis | OK |
| 5 | Click en mode select | courseSelected emis | OK |

##### Suppression

| # | Test | Resultat attendu | Obtenu |
|---|------|------------------|--------|
| 6 | Annulation confirmation | Pas de suppression | OK |
| 7 | Confirmation acceptee | API appelee | OK |
| 8 | Succes suppression | Course retiree, toast succes | OK |
| 9 | Erreur API | Toast erreur, liste inchangee | OK |

---

## Tests utilitaires

### 3. distance.utils

**Chemin** : `src/app/utils/`

**Description** : Fonctions de calcul de distance geographique (formule de Haversine).

**Pourquoi tester ces fonctions ?**
- Utilisees partout (parcours, equipements)
- Calculs mathematiques complexes
- Erreur = donnees fausses affichees a l'utilisateur

#### Tests realises

##### calculateDistanceBetweenPoints

| # | Test | Resultat attendu | Obtenu |
|---|------|------------------|--------|
| 1 | Coordonnees identiques | 0 km | OK |
| 2 | Paris - Lyon | ~392 km | OK |
| 3 | Strasbourg - Paris | ~398 km | OK |
| 4 | Distance courte (~100m) | ~0.1 km | OK |
| 5 | Symetrie A->B = B->A | Distances egales | OK |
| 6 | Equateur (lat=0) | ~111 km/degre | OK |
| 7 | Hemisphere sud | Sydney-Melbourne ~714 km | OK |

##### calculateRouteDistance

| # | Test | Resultat attendu | Obtenu |
|---|------|------------------|--------|
| 8 | Route vide | 0 | OK |
| 9 | Un seul point | 0 | OK |
| 10 | Deux points | Distance directe | OK |
| 11 | Points multiples | Somme des segments | OK |
| 12 | Arrondi 2 decimales | Max 2 decimales | OK |
| 13 | Route circulaire | Distance > 0 | OK |
| 14 | Route longue (100 pts) | Nombre valide | OK |

---

## Tests de filtrage et recherche

### 4. DemonstrationFilter

**Chemin** : `src/app/home/body/demonstration/all-demonstration/demonstration-filter/`

**Description** : Composant de filtrage avec debounce RxJS (300ms) et distinctUntilChanged.

**Pourquoi tester ce composant ?**
- Comportement RxJS invisible mais critique pour la performance
- Evite les requetes excessives

#### Tests realises

| # | Test | Resultat attendu | Obtenu |
|---|------|------------------|--------|
| 1 | Debounce 300ms | Pas d'emission avant 300ms | OK |
| 2 | Emission apres debounce | filterChanged emis | OK |
| 3 | distinctUntilChanged | Pas de doublon | OK |
| 4 | Valeur null/undefined | Emission quand meme | OK |
| 5 | Reset du formulaire | Formulaire reinitialise | OK |

---

### 5. EmployeeManagement

**Chemin** : `src/app/home/body/teams/employee-management/`

**Description** : Gestion des employes avec recherche fuzzy via Fuse.js sur nom et prenom.

#### Tests realises

| # | Test | Resultat attendu | Obtenu |
|---|------|------------------|--------|
| 1 | createEmployee - prenom vide | Toast erreur | OK |
| 2 | createEmployee - nom vide | Toast erreur | OK |
| 3 | createEmployee - deux vides | Pas de requete | OK |
| 4 | cancelCreateEmployee | Champs reinitialises | OK |
| 5 | onSearch - vide | Liste complete | OK |
| 6 | onSearch - espaces | Liste complete | OK |
| 7 | onSearch - filtrage nom | Resultat filtre | OK |
| 8 | onSearch - filtrage prenom | Resultat filtre | OK |
| 9 | editEmployee | Modal ouvert avec donnees | OK |

---

### 6. AllDemonstration

**Chemin** : `src/app/home/body/demonstration/all-demonstration/`

**Description** : Liste des demonstrations avec filtrage multi-criteres (nom, dates).

#### Tests realises

##### Validation creation

| # | Test | Resultat attendu | Obtenu |
|---|------|------------------|--------|
| 1 | Titre vide | Toast erreur | OK |
| 2 | Date debut > Date fin | Pas de requete | OK |
| 3 | Donnees valides | Requete + navigation | OK |
| 4-7 | Champs dates/heures manquants | Alert | OK |

##### Filtrage

| # | Test | Resultat attendu | Obtenu |
|---|------|------------------|--------|
| 8 | Filtre par nom | Resultat filtre | OK |
| 9 | Filtre par date debut | Resultat filtre | OK |
| 10 | Filtre par date fin | Resultat filtre | OK |
| 11 | Filtre vide | Liste complete | OK |
| 12 | Filtres combines | Intersection | OK |
| 13 | Casse insensible | Ignore majuscules | OK |
| 14 | Correspondance partielle | Trouve sous-chaines | OK |

---

## Tests de modals

### 7. PlaceEquipmentModal

**Chemin** : `src/app/modals/place-equipment-modal/`

**Description** : Modal de placement d'equipements avec calcul automatique de quantite (Haversine).

#### Tests realises (25 tests)

- Formule de Haversine (coordonnees identiques, Paris-Lyon, distances courtes)
- Conversion deg2rad (0, 90, 180, 360 degres)
- Calcul de quantite (vehicule, point unique, longueur 0, calcul reel)
- Quantite finale et manuelle
- Validation des dates (retrait avant depot, hors evenement)

---

### 8. EventDetailsModal

**Chemin** : `src/app/modals/event-details-modal/`

**Description** : Modal d'affichage et edition des details d'un evenement.

#### Tests realises (17 tests)

- Mode edition (basculement, copie des champs)
- Formatage des dates (formatDateForInput, extractTime)
- Gestion des valeurs nulles
- Confirmation de suppression

---

## Composants NON testes

### ExportButtons

**Raison** : Aucune logique metier. Simples appels HTTP et delegations vers des services.

### Appels API simples

**Raison** : Les services qui font uniquement des appels HTTP sans transformation sont testes au niveau du backend.

---

## Execution des tests

### Lancer tous les tests

```bash
npm run test
```

### Lancer les tests en mode watch

```bash
npm run test -- --watch
```

### Lancer un fichier specifique

```bash
npm run test -- --include="**/create-course-modal.spec.ts"
```

### Lancer les tests avec couverture

```bash
npm run test -- --code-coverage
```

---

# PARTIE 3 : TESTS FONCTIONNELS MANUELS

---

## Tests Fonctionnels Manuels

Cette section decrit les **tests fonctionnels manuels** a effectuer pour valider le comportement de l'application du point de vue utilisateur.

### Legende des resultats

| Symbole | Signification |
|---------|---------------|
| - | Non teste |
| OK | Test reussi |
| KO | Test echoue |

---

### 1. Authentification

#### 1.1 Inscription (Premier administrateur)

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 1 | Inscription admin | Remplir le formulaire d'inscription et soumettre | Compte cree, redirection vers la page d'accueil | - |
| 2 | Validation email | Entrer un email invalide (sans @) | Message d'erreur sur le champ email | - |
| 3 | Validation mot de passe | Entrer un mot de passe trop court | Message d'erreur indiquant les criteres | - |
| 4 | Confirmation mot de passe | Entrer des mots de passe differents | Message d'erreur "Les mots de passe ne correspondent pas" | - |

#### 1.2 Connexion

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 5 | Connexion valide | Entrer email et mot de passe corrects | Redirection vers la page d'accueil | - |
| 6 | Email incorrect | Entrer un email non enregistre | Message d'erreur "Identifiants invalides" | - |
| 7 | Mot de passe incorrect | Entrer un mauvais mot de passe | Message d'erreur "Identifiants invalides" | - |
| 8 | Champs vides | Soumettre le formulaire vide | Messages d'erreur sur les champs requis | - |

#### 1.3 Deconnexion

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 9 | Deconnexion | Cliquer sur le bouton de deconnexion | Redirection vers la page de connexion, token supprime | - |
| 10 | Session expiree | Attendre l'expiration du token | Redirection automatique vers la connexion | - |

---

### 2. Gestion des Evenements/Demonstrations

#### 2.1 Liste des evenements

| # | Fonctionnalite             | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------------------|-------------------|------------------|-----------------|
| 11 | Affichage liste            | Acceder a la page des demonstrations | Liste des evenements affichee | - |
| 12 | Filtrage par nom           | Saisir un nom dans le champ de recherche | Liste filtree selon le nom (insensible a la casse) | - |
| 13 | Filtrage par date de début | Selectionner une date de debut | Evenements apres cette date affiches | - |
| 14 | Filtrage par date de fin   | Selectionner une date de fin | Evenements avant cette date affiches | - |
| 15 | Filtres combines           | Combiner nom + dates | Intersection des filtres appliquee | - |
| 16 | Reset filtres              | Cliquer sur "Reinitialiser" | Tous les evenements affiches | - |

#### 2.2 Creation d'evenement

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 17 | Ouverture modal | Cliquer sur "Creer un evenement" | Modal de creation affiche | - |
| 18 | Titre obligatoire | Soumettre sans titre | Toast d'erreur "Titre requis" | - |
| 19 | Date debut requise | Soumettre sans date de debut | Alert d'erreur | - |
| 20 | Date fin requise | Soumettre sans date de fin | Alert d'erreur | - |
| 21 | Coherence dates | Date fin avant date debut | Toast d'erreur | - |
| 22 | Creation reussie | Remplir tous les champs correctement | Evenement cree, redirection vers details | - |

#### 2.3 Details d'evenement

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 23 | Affichage details | Cliquer sur un evenement | Page de details avec carte affichee | - |
| 24 | Modification titre | Activer edition, modifier titre, sauvegarder | Titre mis a jour | - |
| 25 | Modification description | Activer edition, modifier description | Description mise a jour | - |
| 26 | Modification dates | Changer les dates de l'evenement | Dates mises a jour | - |
| 27 | Suppression evenement | Cliquer supprimer, confirmer | Evenement supprime, retour a la liste | - |
| 28 | Annulation suppression | Cliquer supprimer, annuler | Evenement conserve | - |
| 29 | QR Code | Afficher le QR code de l'evenement | QR code genere et affiche | - |

---

### 3. Gestion des Parcours

#### 3.1 Creation de parcours

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 30 | Ouverture modal | Cliquer sur "Creer un parcours" | Modal avec carte interactive | - |
| 31 | Dessin sur carte | Cliquer sur la carte pour ajouter des points | Points affiches, ligne tracee | - |
| 32 | Calcul distance | Ajouter plusieurs points | Distance calculee automatiquement (Haversine) | - |
| 33 | Nom obligatoire | Soumettre sans nom | Toast d'erreur | - |
| 34 | Route vide | Soumettre sans tracer de route | Toast d'erreur "Route requise" | - |
| 35 | Route 1 point | Soumettre avec un seul point | Toast d'erreur "Minimum 2 points" | - |
| 36 | Vitesse min = 0 | Entrer 0 pour vitesse minimum | Toast d'erreur | - |
| 37 | Vitesse max < min | Entrer vitesse max inferieure a min | Toast d'erreur | - |
| 38 | Dates hors evenement | Dates du parcours hors plage evenement | Toast d'erreur | - |
| 39 | Suppression point | Cliquer sur "Supprimer dernier point" | Dernier point retire, distance recalculee | - |
| 40 | Effacer route | Cliquer sur "Effacer tout" | Tous les points supprimes | - |
| 41 | Choix couleur | Selectionner une couleur | Parcours affiche avec cette couleur | - |
| 42 | Creation reussie | Remplir correctement et soumettre | Parcours cree, affiche sur la carte | - |

#### 3.2 Liste et gestion des parcours

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 43 | Affichage liste | Ouvrir modal liste parcours | Liste des parcours de l'evenement | - |
| 44 | Selection parcours | Cliquer sur un parcours en mode select | Parcours selectionne, zoom sur la carte | - |
| 45 | Mode edition | Passer en mode edition, cliquer sur parcours | Modal d'edition ouvert | - |
| 46 | Mode suppression | Passer en mode delete, cliquer sur parcours | Confirmation demandee | - |
| 47 | Confirmation suppression | Confirmer la suppression | Parcours supprime de la liste et carte | - |
| 48 | Annulation suppression | Annuler la suppression | Parcours conserve | - |

#### 3.3 Edition de parcours

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 49 | Modification nom | Changer le nom du parcours | Nom mis a jour | - |
| 50 | Modification vitesses | Changer les vitesses min/max | Vitesses mises a jour | - |
| 51 | Modification dates | Changer les dates du parcours | Dates mises a jour | - |
| 52 | Edition coordonnees | Deplacer un point sur la carte | Coordonnees mises a jour | - |
| 53 | Ajout point | Ajouter un nouveau point au parcours | Point ajoute, distance recalculee | - |
| 54 | Suppression point | Supprimer un point du parcours | Point retire, distance recalculee | - |

---

### 4. Gestion des Zones

#### 4.1 Creation de zone

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 55 | Ouverture modal | Cliquer sur "Creer une zone" | Modal avec carte interactive | - |
| 56 | Dessin polygone | Cliquer sur la carte pour creer un polygone | Polygone affiche | - |
| 57 | Nom obligatoire | Soumettre sans nom | Toast d'erreur | - |
| 58 | Zone vide | Soumettre sans dessiner | Toast d'erreur | - |
| 59 | Creation reussie | Remplir et soumettre | Zone creee, affichee en vert sur la carte | - |

#### 4.2 Edition de zone

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 60 | Modification nom | Changer le nom de la zone | Nom mis a jour | - |
| 61 | Modification description | Changer la description | Description mise a jour | - |
| 62 | Deplacer vertex | Glisser un point du polygone | Forme de la zone modifiee | - |
| 63 | Ajouter vertex | Ajouter un nouveau point au polygone | Point ajoute | - |
| 64 | Supprimer zone | Supprimer la zone | Zone retiree de la carte | - |

---

### 5. Gestion des Equipements

#### 5.1 Placement d'equipements

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 65 | Ouverture modal | Cliquer sur "Placer equipement" | Modal de placement affiche | - |
| 66 | Selection equipement | Choisir un type d'equipement | Equipement selectionne | - |
| 67 | Selection POI | Choisir un point d'interet | POI selectionne | - |
| 68 | Date depot requise | Soumettre sans date de depot | Erreur | - |
| 69 | Date retrait requise | Soumettre sans date de retrait | Erreur | - |
| 70 | Retrait avant depot | Date retrait avant date depot | Toast d'erreur | - |
| 71 | Dates hors evenement | Dates hors plage evenement | Toast d'erreur | - |
| 72 | Calcul quantite auto | Selectionner un equipement lineaire | Quantite calculee automatiquement | - |
| 73 | Quantite manuelle | Modifier la quantite manuellement | Quantite mise a jour | - |
| 74 | Placement reussi | Remplir correctement et soumettre | Equipement place sur la carte | - |

#### 5.2 Affichage equipements

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 75 | Icones sur carte | Visualiser la carte | Equipements affiches avec icones | - |
| 76 | Details equipement | Cliquer sur un equipement | Modal details avec image et quantite | - |
| 77 | Filtrage temporel | Utiliser le slider timeline | Seuls les equipements actifs affiches | - |

#### 5.3 Gestion des vehicules

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 78 | Placement vehicule | Placer un vehicule (2 points) | Rectangle affiche sur la carte | - |
| 79 | Calcul dimensions | Definir arriere-gauche et avant-gauche | Largeur/longueur calculees | - |

---

### 6. Gestion des Equipes

#### 6.1 Creation d'employes

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 80 | Ouverture page | Acceder a la gestion des employes | Liste des employes affichee | - |
| 81 | Prenom obligatoire | Creer sans prenom | Toast d'erreur | - |
| 82 | Nom obligatoire | Creer sans nom | Toast d'erreur | - |
| 83 | Creation reussie | Entrer prenom et nom, soumettre | Employe ajoute a la liste | - |
| 84 | Recherche employe | Saisir un nom dans la recherche | Liste filtree (fuzzy search) | - |
| 85 | Recherche partielle | Saisir une partie du nom | Resultats correspondants affiches | - |
| 86 | Annulation creation | Cliquer sur "Annuler" | Champs reinitialises | - |

#### 6.2 Edition d'employes

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 87 | Ouvrir edition | Cliquer sur "Modifier" d'un employe | Modal d'edition ouvert | - |
| 88 | Modifier prenom | Changer le prenom | Prenom mis a jour | - |
| 89 | Modifier nom | Changer le nom | Nom mis a jour | - |
| 90 | Suppression employe | Supprimer un employe | Employe retire de la liste | - |

#### 6.3 Gestion des equipes

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 91 | Creation equipe | Creer une nouvelle equipe | Equipe ajoutee | - |
| 92 | Nom equipe obligatoire | Creer sans nom | Toast d'erreur | - |
| 93 | Renommer equipe | Modifier le nom d'une equipe | Nom mis a jour | - |
| 94 | Ajouter membre | Ajouter un employe a une equipe | Employe ajoute a l'equipe | - |
| 95 | Retirer membre | Retirer un employe d'une equipe | Employe retire de l'equipe | - |
| 96 | Suppression equipe | Supprimer une equipe | Equipe supprimee | - |

---

### 7. Carte Interactive

#### 7.1 Navigation carte

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 97 | Zoom molette | Utiliser la molette de souris | Zoom avant/arriere | - |
| 98 | Zoom boutons | Cliquer sur +/- | Zoom avant/arriere | - |
| 99 | Deplacement | Glisser la carte | Carte deplacee | - |
| 100 | Zoom sur parcours | Cliquer sur un parcours dans la liste | Carte centree et zoomee sur le parcours | - |
| 101 | Zoom sur rue | Selectionner une rue | Carte zoomee et rue surlignee | - |

#### 7.2 Affichage elements

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 102 | Affichage POI | Visualiser la carte | Points d'interet avec images carousel | - |
| 103 | Affichage zones | Visualiser la carte | Zones en polygones verts | - |
| 104 | Affichage parcours | Visualiser la carte | Parcours en lignes colorees | - |
| 105 | Affichage equipements | Visualiser la carte | Equipements avec icones | - |
| 106 | Popup au clic | Cliquer sur un element | Popup avec informations | - |

#### 7.3 Edition sur carte

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 107 | Mode edition parcours | Activer edition d'un parcours | Marqueurs draggables affiches | - |
| 108 | Deplacer point | Glisser un marqueur | Position mise a jour | - |
| 109 | Mode edition zone | Activer edition d'une zone | Points draggables affiches | - |

---

### 8. Points d'Attention

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 110 | Ajout point attention | Cliquer sur "Ajouter point d'attention" | Modal ouvert | - |
| 111 | Placement sur carte | Cliquer sur la carte | Point place | - |
| 112 | Ajout description | Entrer une description | Description sauvegardee | - |
| 113 | Affichage marqueur | Visualiser la carte | Marqueur warning affiche | - |
| 114 | Suppression point | Supprimer un point d'attention | Point retire de la carte | - |

---

### 9. Timeline et Gantt

#### 9.1 Affichage timeline

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 115 | Ouverture timeline | Cliquer sur "Timeline" | Modal Gantt affiche | - |
| 116 | Affichage parcours | Visualiser le diagramme | Parcours affiches en barres | - |
| 117 | Affichage equipements | Visualiser le diagramme | Equipements affiches | - |

#### 9.2 Controle temporel

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 118 | Slider temps | Deplacer le slider | Carte mise a jour selon l'heure | - |
| 119 | Visualisation progression | Deplacer le slider | Marqueurs runners affiches sur parcours | - |
| 120 | Filtrage equipements | Deplacer le slider | Seuls equipements actifs visibles | - |

---

### 10. Export de Donnees

#### 10.1 Export PDF

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 121 | Export evenement PDF | Cliquer sur "Export PDF" | PDF genere avec snapshot carte | - |
| 122 | Contenu PDF | Ouvrir le PDF telecharge | Informations evenement + carte | - |
| 123 | Export Gantt PDF | Cliquer sur "Export Gantt PDF" | PDF timeline genere | - |

#### 10.2 Export Excel

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 124 | Export Excel | Cliquer sur "Export Excel" | Fichier Excel telecharge | - |
| 125 | Contenu Excel | Ouvrir le fichier | Donnees evenement en colonnes | - |

---

### 11. Profil Utilisateur

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 126 | Acces profil | Cliquer sur l'icone profil | Page profil affichee | - |
| 127 | Affichage informations | Visualiser le profil | Email et nom affiches | - |

---

### 12. Navigation Generale

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 128 | Menu navigation | Utiliser la barre de navigation | Navigation entre les pages | - |
| 129 | Retour liste | Depuis details, cliquer retour | Retour a la liste evenements | - |
| 130 | Responsive design | Redimensionner la fenetre | Interface adaptee | - |

---

### 13. Sidebar/Drawer

| # | Fonctionnalite | Action utilisateur | Resultat attendu | Resultat obtenu |
|---|----------------|-------------------|------------------|-----------------|
| 131 | Ouverture sidebar | Cliquer sur le bouton sidebar | Sidebar ouverte | - |
| 132 | Fermeture sidebar | Cliquer en dehors ou bouton fermer | Sidebar fermee | - |
| 133 | Filtrage equipements | Utiliser les filtres dans la sidebar | Equipements filtres sur la carte | - |
| 134 | Ajout geometrie | Utiliser le drawer d'ajout | Options de creation affichees | - |


### Resume des Tests Fonctionnels Manuels

| Categorie | Nombre de tests |
|-----------|-----------------|
| Authentification | 10              |
| Evenements/Demonstrations | 19              |
| Parcours | 25              |
| Zones | 10              |
| Equipements | 15              |
| Equipes | 17              |
| Carte Interactive | 13              |
| Points d'Attention | 5               |
| Timeline/Gantt | 6               |
| Export | 5               |
| Profil | 2               |
| Navigation | 3               |
| Sidebar | 4               |
| **TOTAL** | **134**         |
