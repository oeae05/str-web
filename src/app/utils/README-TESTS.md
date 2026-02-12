# Tests - distance.utils

## Description de l'utilitaire

Fonctions de calcul de distance geographique utilisant la formule de Haversine pour calculer la distance entre deux points sur une sphere (Terre).

---

## Tests realises

### calculateDistanceBetweenPoints (Formule de Haversine)

| #   | Ce qu'on teste          | Pourquoi on teste                      | Resultat attendu         | Resultat obtenu |
| --- | ----------------------- | -------------------------------------- | ------------------------ | --------------- |
| 1   | Coordonnees identiques  | Cas limite: meme point                 | Distance = 0             | OK              |
| 2   | Paris - Lyon            | Validation avec distance reelle connue | ~392 km (tolerance 5%)   | OK              |
| 3   | Strasbourg - Paris      | Deuxieme validation reelle             | ~398 km                  | OK              |
| 4   | Distance courte (~100m) | Precision sur petites distances        | ~0.1 km                  | OK              |
| 5   | Symetrie A->B = B->A    | Propriete mathematique                 | Distances egales         | OK              |
| 6   | Coordonnees equateur    | Cas particulier latitude 0             | ~111 km/degre            | OK              |
| 7   | Hemisphere sud          | Coordonnees negatives                  | Sydney-Melbourne ~714 km | OK              |

### calculateRouteDistance

| #   | Ce qu'on teste         | Pourquoi on teste         | Resultat attendu | Resultat obtenu |
| --- | ---------------------- | ------------------------- | ---------------- | --------------- |
| 8   | Route vide             | Cas limite tableau vide   | 0                | OK              |
| 9   | Un seul point          | Cas limite pas de segment | 0                | OK              |
| 10  | Deux points            | Cas minimal               | Distance directe | OK              |
| 11  | Points multiples       | Somme des segments        | Somme correcte   | OK              |
| 12  | Arrondi 2 decimales    | Format resultat           | Max 2 decimales  | OK              |
| 13  | Route circulaire       | Retour au depart          | Distance > 0     | OK              |
| 14  | Route longue (100 pts) | Performance et stabilite  | Nombre valide    | OK              |

---

## Cas NON testes (et pourquoi)

- **toRadians** : Fonction interne privee, testee indirectement via les autres tests
- **Coordonnees invalides** : L'API Leaflet garantit des coordonnees valides en amont

---

## Pourquoi ces tests sont importants

La formule de Haversine est utilisee pour :

1. **Calcul de distance des parcours** : Affichee aux utilisateurs
2. **Calcul automatique de quantite d'equipements** : Dans PlaceEquipmentModal
3. **Validation des donnees** : Distance stockee en base de donnees

Une erreur dans ces calculs aurait un impact direct sur les operations terrain.
