# Tests - AllDemonstration

## Description du composant

Composant d'affichage de la liste des demonstrations avec filtrage par nom et dates, creation de nouvelles demonstrations, et navigation.

---

## Tests realises

### 1. Creation du composant

| Ce qu'on teste             | Pourquoi on teste    | Resultat attendu | Resultat obtenu |
| -------------------------- | -------------------- | ---------------- | --------------- |
| Instanciation du composant | Verification de base | Composant cree   | OK              |

### 2. Chargement au demarrage

| Ce qu'on teste                         | Pourquoi on teste                                   | Resultat attendu              | Resultat obtenu |
| -------------------------------------- | --------------------------------------------------- | ----------------------------- | --------------- |
| `ngOnInit()` charge les demonstrations | Le composant doit afficher les donnees au demarrage | Service appele, liste remplie | OK              |

### 3. Ajout demo - Titre vide

| Ce qu'on teste                       | Pourquoi on teste               | Resultat attendu              | Resultat obtenu |
| ------------------------------------ | ------------------------------- | ----------------------------- | --------------- |
| `addDemonstration()` avec titre vide | Validation obligatoire du titre | Toast erreur, pas d'appel API | OK              |

### 4. Ajout demo - Date debut apres date fin

| Ce qu'on teste      | Pourquoi on teste    | Resultat attendu | Resultat obtenu |
| ------------------- | -------------------- | ---------------- | --------------- |
| StartDate > EndDate | Coherence temporelle | Pas d'appel API  | OK              |

### 5. Ajout demo - Donnees valides

| Ce qu'on teste                    | Pourquoi on teste       | Resultat attendu                     | Resultat obtenu |
| --------------------------------- | ----------------------- | ------------------------------------ | --------------- |
| Toutes les donnees sont correctes | Cas nominal de creation | API appelee, navigation vers la demo | OK              |

### 6. Ajout demo - Date debut manquante

| Ce qu'on teste   | Pourquoi on teste                  | Resultat attendu        | Resultat obtenu |
| ---------------- | ---------------------------------- | ----------------------- | --------------- |
| `startDate` vide | Validation des champs obligatoires | Alerte, pas d'appel API | OK              |

### 7. Ajout demo - Date fin manquante

| Ce qu'on teste | Pourquoi on teste                  | Resultat attendu        | Resultat obtenu |
| -------------- | ---------------------------------- | ----------------------- | --------------- |
| `endDate` vide | Validation des champs obligatoires | Alerte, pas d'appel API | OK              |

### 8. Ajout demo - Heure debut manquante

| Ce qu'on teste   | Pourquoi on teste                  | Resultat attendu        | Resultat obtenu |
| ---------------- | ---------------------------------- | ----------------------- | --------------- |
| `startTime` vide | Validation des champs obligatoires | Alerte, pas d'appel API | OK              |

### 9. Ajout demo - Heure fin manquante

| Ce qu'on teste | Pourquoi on teste                  | Resultat attendu        | Resultat obtenu |
| -------------- | ---------------------------------- | ----------------------- | --------------- |
| `endTime` vide | Validation des champs obligatoires | Alerte, pas d'appel API | OK              |

### 10. Navigation vers details

| Ce qu'on teste         | Pourquoi on teste                   | Resultat attendu        | Resultat obtenu |
| ---------------------- | ----------------------------------- | ----------------------- | --------------- |
| `goToDemonstration(5)` | Navigation vers une demo specifique | Router appele avec ID 5 | OK              |

### 11. Filtrage par nom

| Ce qu'on teste                                            | Pourquoi on teste   | Resultat attendu          | Resultat obtenu |
| --------------------------------------------------------- | ------------------- | ------------------------- | --------------- |
| Filtre "autre" sur liste avec "Demo test" et "Autre demo" | Recherche textuelle | 1 resultat : "Autre demo" | OK              |

### 12. Filtrage par date debut

| Ce qu'on teste                                     | Pourquoi on teste | Resultat attendu | Resultat obtenu |
| -------------------------------------------------- | ----------------- | ---------------- | --------------- |
| Filtre startDate = "2026-01-11" (demo finit le 10) | Filtrage temporel | 0 resultats      | OK              |

### 13. Filtrage par date fin

| Ce qu'on teste                                      | Pourquoi on teste | Resultat attendu | Resultat obtenu |
| --------------------------------------------------- | ----------------- | ---------------- | --------------- |
| Filtre endDate = "2026-01-09" (demo commence le 10) | Filtrage temporel | 0 resultats      | OK              |

### 14. Filtrage vide - Toutes les demos

| Ce qu'on teste                    | Pourquoi on teste | Resultat attendu  | Resultat obtenu |
| --------------------------------- | ----------------- | ----------------- | --------------- |
| Filtre avec tous les champs vides | Reset du filtre   | 3 demos affichees | OK              |

### 15. Combinaison de filtres

| Ce qu'on teste                  | Pourquoi on teste | Resultat attendu        | Resultat obtenu |
| ------------------------------- | ----------------- | ----------------------- | --------------- |
| Nom "fest" + startDate combinés | Filtres multiples | 1 resultat : "Festival" | OK              |

### 16. Recherche insensible a la casse

| Ce qu'on teste                         | Pourquoi on teste                                     | Resultat attendu | Resultat obtenu |
| -------------------------------------- | ----------------------------------------------------- | ---------------- | --------------- |
| Recherche "CONCERT" sur "CONCERT ROCK" | UX : l'utilisateur ne doit pas se soucier de la casse | 1 resultat       | OK              |

### 17. Correspondance partielle du nom

| Ce qu'on teste                                               | Pourquoi on teste              | Resultat attendu | Resultat obtenu |
| ------------------------------------------------------------ | ------------------------------ | ---------------- | --------------- |
| Recherche "rock" trouve "Concert de Rock" et "Rock Festival" | Recherche inclusive (contains) | 2 resultats      | OK              |

---

## Cas NON testes (et pourquoi)

- **showDemonstrationRoute** : Appelle simplement `mapService.drawCourses`, pas de logique metier
- **showModal toggle** : Simple boolean, pas de logique complexe
- **Les icones Lucide** : Simples references statiques
- **Gestion des erreurs lors de l'ajout** : Le try/catch ne fait qu'un console.error
