# Tests - EmployeeManagement

## Description du composant

Composant de gestion des employes/membres avec operations CRUD et recherche fuzzy via Fuse.js sur le nom et prenom.

---

## Tests realises

### 1. Validation creation employe - Prenom vide

| Ce qu'on teste                           | Pourquoi on teste                             | Resultat attendu                            | Resultat obtenu |
| ---------------------------------------- | --------------------------------------------- | ------------------------------------------- | --------------- |
| `createEmployee()` avec `firstname` vide | Empecher la creation d'un employe sans prenom | Aucune requete HTTP envoyee, toast d'erreur | OK              |

### 2. Validation creation employe - Nom vide

| Ce qu'on teste                          | Pourquoi on teste                          | Resultat attendu                            | Resultat obtenu |
| --------------------------------------- | ------------------------------------------ | ------------------------------------------- | --------------- |
| `createEmployee()` avec `lastname` vide | Empecher la creation d'un employe sans nom | Aucune requete HTTP envoyee, toast d'erreur | OK              |

### 3. Validation creation employe - Les deux vides

| Ce qu'on teste                                | Pourquoi on teste         | Resultat attendu            | Resultat obtenu |
| --------------------------------------------- | ------------------------- | --------------------------- | --------------- |
| `createEmployee()` avec les deux champs vides | Cas extreme de validation | Aucune requete HTTP envoyee | OK              |

### 4. cancelCreateEmployee

| Ce qu'on teste                         | Pourquoi on teste                       | Resultat attendu           | Resultat obtenu |
| -------------------------------------- | --------------------------------------- | -------------------------- | --------------- |
| Reset des champs firstname et lastname | Nettoyage correct avant nouvelle saisie | Les deux champs sont vides | OK              |

### 5. onSearch - Requete vide

| Ce qu'on teste             | Pourquoi on teste                      | Resultat attendu         | Resultat obtenu |
| -------------------------- | -------------------------------------- | ------------------------ | --------------- |
| Recherche avec chaine vide | Afficher tous les employes sans filtre | Liste complete retournee | OK              |

### 6. onSearch - Espaces uniquement

| Ce qu'on teste         | Pourquoi on teste                             | Resultat attendu         | Resultat obtenu |
| ---------------------- | --------------------------------------------- | ------------------------ | --------------- |
| Recherche avec espaces | Gerer le cas ou l'utilisateur met des espaces | Liste complete retournee | OK              |

### 7. onSearch - Filtrage par nom de famille

| Ce qu'on teste                      | Pourquoi on teste                           | Resultat attendu                            | Resultat obtenu |
| ----------------------------------- | ------------------------------------------- | ------------------------------------------- | --------------- |
| Recherche "Dupont" parmi 3 employes | Verifier la recherche sur le champ lastName | 1 resultat : employe avec lastName "Dupont" | OK              |

### 8. onSearch - Filtrage par prenom

| Ce qu'on teste                     | Pourquoi on teste                            | Resultat attendu                            | Resultat obtenu |
| ---------------------------------- | -------------------------------------------- | ------------------------------------------- | --------------- |
| Recherche "Marie" parmi 3 employes | Verifier la recherche sur le champ firstName | 1 resultat : employe avec firstName "Marie" | OK              |

### 9. editEmployee

| Ce qu'on teste                      | Pourquoi on teste                                     | Resultat attendu                      | Resultat obtenu |
| ----------------------------------- | ----------------------------------------------------- | ------------------------------------- | --------------- |
| Selection d'un employe pour edition | Verifier que le modal s'ouvre avec les bonnes donnees | selectedEmployee defini, modal ouvert | OK              |

---

## Cas NON testes (et pourquoi)

- **fetchEmployeeList / fetchEventList** : Appels API simples sans logique metier complexe
- **deleteEmployee** : Appel API simple avec confirmation
- **Les icones Lucide** : Simples references statiques
- **selectedEmployee initial** : Juste une structure de donnees par defaut
