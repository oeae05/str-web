# Tests - PlaceEquipmentModal

## Description du composant

Modal complexe pour le placement d'equipements sur la carte avec calculs geometriques (formule de Haversine), gestion de coordonnees, et validation de dates.

---

## Tests realises

### 1. calculateDistance - Coordonnees identiques

| Ce qu'on teste                        | Pourquoi on teste                     | Resultat attendu | Resultat obtenu |
| ------------------------------------- | ------------------------------------- | ---------------- | --------------- |
| Distance entre deux points identiques | Cas limite de la formule de Haversine | 0 km             | OK              |

### 2. calculateDistance - Paris-Lyon (~392 km)

| Ce qu'on teste               | Pourquoi on teste                                           | Resultat attendu    | Resultat obtenu |
| ---------------------------- | ----------------------------------------------------------- | ------------------- | --------------- |
| Distance entre Paris et Lyon | Verifier la precision de la formule sur une grande distance | Entre 390 et 400 km | OK              |

### 3. calculateDistance - Courte distance (~100m)

| Ce qu'on teste                | Pourquoi on teste                                                        | Resultat attendu      | Resultat obtenu |
| ----------------------------- | ------------------------------------------------------------------------ | --------------------- | --------------- |
| Distance d'environ 100 metres | Verifier la precision pour les petites distances (cas reel du placement) | Entre 0.09 et 0.11 km | OK              |

### 4. deg2rad - 0 degres

| Ce qu'on teste         | Pourquoi on teste | Resultat attendu | Resultat obtenu |
| ---------------------- | ----------------- | ---------------- | --------------- |
| Conversion de 0 degres | Cas limite        | 0 radians        | OK              |

### 5. deg2rad - 180 degres

| Ce qu'on teste           | Pourquoi on teste         | Resultat attendu | Resultat obtenu |
| ------------------------ | ------------------------- | ---------------- | --------------- |
| Conversion de 180 degres | Valeur connue (demi-tour) | PI radians       | OK              |

### 6. deg2rad - 90 degres

| Ce qu'on teste          | Pourquoi on teste           | Resultat attendu | Resultat obtenu |
| ----------------------- | --------------------------- | ---------------- | --------------- |
| Conversion de 90 degres | Valeur connue (angle droit) | PI/2 radians     | OK              |

### 7. deg2rad - 360 degres

| Ce qu'on teste           | Pourquoi on teste | Resultat attendu | Resultat obtenu |
| ------------------------ | ----------------- | ---------------- | --------------- |
| Conversion de 360 degres | Tour complet      | 2\*PI radians    | OK              |

### 8. autoCalculatedQuantity - Vehicule

| Ce qu'on teste                                | Pourquoi on teste                 | Resultat attendu | Resultat obtenu |
| --------------------------------------------- | --------------------------------- | ---------------- | --------------- |
| Quantite pour un equipement de type "vehicle" | Un vehicule = toujours quantite 1 | 1                | OK              |

### 9. autoCalculatedQuantity - Un seul point

| Ce qu'on teste                            | Pourquoi on teste          | Resultat attendu | Resultat obtenu |
| ----------------------------------------- | -------------------------- | ---------------- | --------------- |
| Quantite avec un seul point de coordonnee | Pas de distance a calculer | 1                | OK              |

### 10. autoCalculatedQuantity - Longueur zero

| Ce qu'on teste                                  | Pourquoi on teste        | Resultat attendu | Resultat obtenu |
| ----------------------------------------------- | ------------------------ | ---------------- | --------------- |
| Quantite quand l'equipement a une longueur de 0 | Eviter division par zero | 1                | OK              |

### 11. autoCalculatedQuantity - Pas d'equipement

| Ce qu'on teste                       | Pourquoi on teste | Resultat attendu | Resultat obtenu |
| ------------------------------------ | ----------------- | ---------------- | --------------- |
| Quantite sans equipement selectionne | Robustesse        | 1                | OK              |

### 12. autoCalculatedQuantity - Calcul base sur distance

| Ce qu'on teste                    | Pourquoi on teste                   | Resultat attendu | Resultat obtenu |
| --------------------------------- | ----------------------------------- | ---------------- | --------------- |
| 300m de barrieres de 100m chacune | Verifier le calcul metier principal | 3-4 barrieres    | OK              |

### 13. finalQuantity - Quantite manuelle

| Ce qu'on teste                            | Pourquoi on teste                | Resultat attendu | Resultat obtenu |
| ----------------------------------------- | -------------------------------- | ---------------- | --------------- |
| Retour de la quantite manuelle si definie | Priorite a la saisie utilisateur | 10               | OK              |

### 14. finalQuantity - Quantite auto

| Ce qu'on teste                                  | Pourquoi on teste       | Resultat attendu | Resultat obtenu |
| ----------------------------------------------- | ----------------------- | ---------------- | --------------- |
| Retour du calcul auto si pas de saisie manuelle | Comportement par defaut | 1 (auto)         | OK              |

### 15. onQuantityChange - Valeur positive

| Ce qu'on teste                   | Pourquoi on teste              | Resultat attendu   | Resultat obtenu |
| -------------------------------- | ------------------------------ | ------------------ | --------------- |
| Mise a jour avec valeur positive | Accepter les quantites valides | manualQuantity = 5 | OK              |

### 16. onQuantityChange - Valeur zero

| Ce qu'on teste            | Pourquoi on teste      | Resultat attendu      | Resultat obtenu |
| ------------------------- | ---------------------- | --------------------- | --------------- |
| Mise a jour avec valeur 0 | Reset vers calcul auto | manualQuantity = null | OK              |

### 17. onQuantityChange - Valeur negative

| Ce qu'on teste                   | Pourquoi on teste             | Resultat attendu      | Resultat obtenu |
| -------------------------------- | ----------------------------- | --------------------- | --------------- |
| Mise a jour avec valeur negative | Rejeter les valeurs invalides | manualQuantity = null | OK              |

### 18. resetQuantity

| Ce qu'on teste                  | Pourquoi on teste            | Resultat attendu      | Resultat obtenu |
| ------------------------------- | ---------------------------- | --------------------- | --------------- |
| Reinitialisation de la quantite | Retour au calcul automatique | manualQuantity = null | OK              |

### 19. toggleDropdown

| Ce qu'on teste                    | Pourquoi on teste | Resultat attendu  | Resultat obtenu |
| --------------------------------- | ----------------- | ----------------- | --------------- |
| Basculement de l'etat du dropdown | Fonctionnalite UI | Toggle true/false | OK              |

### 20. getIconUrl - Pas d'image

| Ce qu'on teste                         | Pourquoi on teste       | Resultat attendu         | Resultat obtenu |
| -------------------------------------- | ----------------------- | ------------------------ | --------------- |
| URL quand l'equipement n'a pas d'image | Afficher un placeholder | URL avec placeholder.png | OK              |

### 21. getIconUrl - Avec image

| Ce qu'on teste                     | Pourquoi on teste       | Resultat attendu           | Resultat obtenu |
| ---------------------------------- | ----------------------- | -------------------------- | --------------- |
| URL quand l'equipement a une image | Afficher la bonne image | URL avec le nom du fichier | OK              |

### 22. Validation dates - Retrait avant pose

| Ce qu'on teste                        | Pourquoi on teste       | Resultat attendu      | Resultat obtenu |
| ------------------------------------- | ----------------------- | --------------------- | --------------- |
| Date de retrait avant la date de pose | Logique metier critique | Detection de l'erreur | OK              |

### 23. Validation dates - Pose avant evenement

| Ce qu'on teste                             | Pourquoi on teste    | Resultat attendu      | Resultat obtenu |
| ------------------------------------------ | -------------------- | --------------------- | --------------- |
| Date de pose avant le debut de l'evenement | Coherence temporelle | Detection de l'erreur | OK              |

### 24. Validation dates - Retrait apres evenement

| Ce qu'on teste                              | Pourquoi on teste    | Resultat attendu      | Resultat obtenu |
| ------------------------------------------- | -------------------- | --------------------- | --------------- |
| Date de retrait apres la fin de l'evenement | Coherence temporelle | Detection de l'erreur | OK              |

### 25. Validation dates - Plage valide

| Ce qu'on teste                               | Pourquoi on teste        | Resultat attendu      | Resultat obtenu |
| -------------------------------------------- | ------------------------ | --------------------- | --------------- |
| Dates valides dans la periode de l'evenement | Cas nominal (happy path) | Toutes validations OK | OK              |

---

## Cas NON testes (et pourquoi)

- **Interactions Leaflet (placerPoint, annulerPoint, onMapClick)** : Necessitent des mocks complexes de la carte et ne testent pas de logique metier critique
- **drawTempMarkers, drawVehicleRectangle, clearTempMarkers** : Fonctions de rendu graphique, testables visuellement
- **saveSelection (appel API)** : Mock HTTP complexe pour peu de valeur ajoutee
- **loadEventPois, loadEquipments** : Simples appels API
- **ngOnInit, ngOnDestroy** : Lifecycle hooks avec peu de logique testable
