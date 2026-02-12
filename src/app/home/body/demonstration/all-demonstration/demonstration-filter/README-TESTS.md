# Tests - DemonstrationFilter

## Description du composant

Composant de filtrage pour la liste des demonstrations avec un formulaire reactif utilisant debounce et distinctUntilChanged.

---

## Tests realises

### 1. Initialisation du formulaire

| Ce qu'on teste                                    | Pourquoi on teste                                                          | Resultat attendu                           | Resultat obtenu |
| ------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------ | --------------- |
| Le formulaire s'initialise avec des valeurs vides | S'assurer que le composant demarre dans un etat propre sans filtres actifs | `{ name: '', startDate: '', endDate: '' }` | OK              |

### 2. Emission avec debounce (300ms)

| Ce qu'on teste                                         | Pourquoi on teste                                        | Resultat attendu                          | Resultat obtenu |
| ------------------------------------------------------ | -------------------------------------------------------- | ----------------------------------------- | --------------- |
| L'evenement `filterChanged` n'est pas emis avant 300ms | Eviter les appels API excessifs lors de la frappe rapide | Aucune emission a 200ms, emission a 350ms | OK              |

### 3. distinctUntilChanged - Pas de doublon

| Ce qu'on teste                                                            | Pourquoi on teste                                                        | Resultat attendu                          | Resultat obtenu |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------------------------- | --------------- |
| Deux valeurs identiques consecutives ne declenchent qu'une seule emission | Eviter les appels API inutiles si l'utilisateur revient a la meme valeur | 1 seule emission pour 2 patchs identiques | OK              |

### 4. Gestion des valeurs nulles

| Ce qu'on teste                                         | Pourquoi on teste                                       | Resultat attendu                           | Resultat obtenu |
| ------------------------------------------------------ | ------------------------------------------------------- | ------------------------------------------ | --------------- |
| Les valeurs null sont remplacees par des chaines vides | Eviter les erreurs null/undefined cote API ou affichage | `{ name: '', startDate: '', endDate: '' }` | OK              |

### 5. Reset du filtre

| Ce qu'on teste                               | Pourquoi on teste                                       | Resultat attendu     | Resultat obtenu |
| -------------------------------------------- | ------------------------------------------------------- | -------------------- | --------------- |
| `resetFilter()` remet tous les champs a vide | Permettre a l'utilisateur de reinitialiser sa recherche | Tous les champs a '' | OK              |

### 6. Reset declenche une emission

| Ce qu'on teste                                 | Pourquoi on teste                          | Resultat attendu            | Resultat obtenu |
| ---------------------------------------------- | ------------------------------------------ | --------------------------- | --------------- |
| Le reset declenche l'evenement `filterChanged` | La liste doit se mettre a jour apres reset | 2 emissions (patch + reset) | OK              |

---

## Cas NON testes (et pourquoi)

- **Rendu du template HTML** : Ce n'est qu'un formulaire simple sans logique d'affichage complexe
- **L'icone RotateCcw** : C'est juste une reference statique a une icone, pas de logique
