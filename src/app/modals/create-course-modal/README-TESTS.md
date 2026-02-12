# Tests - CreateCourseModal

## Description du composant

Modal de creation d'un nouveau parcours avec dessin interactif sur la carte, validation des donnees, et calcul automatique de la distance.

---

## Tests realises

### Validation: Nom du parcours

| #   | Ce qu'on teste              | Pourquoi on teste          | Resultat attendu             | Resultat obtenu |
| --- | --------------------------- | -------------------------- | ---------------------------- | --------------- |
| 1   | Nom vide                    | Empecher parcours sans nom | Toast erreur, pas de requete | OK              |
| 2   | Nom avec espaces uniquement | Cas limite trim()          | Toast erreur, pas de requete | OK              |

### Validation: Route/Parcours

| #   | Ce qu'on teste        | Pourquoi on teste                | Resultat attendu             | Resultat obtenu |
| --- | --------------------- | -------------------------------- | ---------------------------- | --------------- |
| 3   | Route vide (0 points) | Parcours impossible sans trace   | Toast erreur, pas de requete | OK              |
| 4   | Route avec 1 point    | Minimum 2 points pour un segment | Toast erreur, pas de requete | OK              |

### Validation: Dates

| #   | Ce qu'on teste          | Pourquoi on teste         | Resultat attendu             | Resultat obtenu |
| --- | ----------------------- | ------------------------- | ---------------------------- | --------------- |
| 5   | startDate manquante     | Champ obligatoire         | Toast erreur, pas de requete | OK              |
| 6   | endDate manquante       | Champ obligatoire         | Toast erreur, pas de requete | OK              |
| 7   | endDate avant startDate | Coherence temporelle      | Toast erreur, pas de requete | OK              |
| 8   | endDate = startDate     | Duree nulle invalide      | Toast erreur, pas de requete | OK              |
| 9   | Course avant evenement  | Doit etre dans les bornes | Toast erreur, pas de requete | OK              |
| 10  | Course apres evenement  | Doit etre dans les bornes | Toast erreur, pas de requete | OK              |

### Validation: Vitesses

| #   | Ce qu'on teste       | Pourquoi on teste        | Resultat attendu             | Resultat obtenu |
| --- | -------------------- | ------------------------ | ---------------------------- | --------------- |
| 11  | minSpeed = 0         | Vitesse positive requise | Toast erreur, pas de requete | OK              |
| 12  | highSpeed = 0        | Vitesse positive requise | Toast erreur, pas de requete | OK              |
| 13  | minSpeed negative    | Valeur aberrante         | Toast erreur, pas de requete | OK              |
| 14  | highSpeed = minSpeed | Plage de vitesse nulle   | Toast erreur, pas de requete | OK              |
| 15  | highSpeed < minSpeed | Incoherence logique      | Toast erreur, pas de requete | OK              |

### Creation reussie (Happy Path)

| #   | Ce qu'on teste                 | Pourquoi on teste        | Resultat attendu                     | Resultat obtenu |
| --- | ------------------------------ | ------------------------ | ------------------------------------ | --------------- |
| 16  | Appel API avec donnees valides | Verification integration | createCourse appele avec bons params | OK              |
| 17  | Emissions d'evenements         | Communication parent     | courseCreated + closed emis          | OK              |

### Gestion de la route

| #   | Ce qu'on teste           | Pourquoi on teste         | Resultat attendu          | Resultat obtenu |
| --- | ------------------------ | ------------------------- | ------------------------- | --------------- |
| 18  | Calcul distance          | Getter calculatedDistance | Distance >= 0             | OK              |
| 19  | Distance route vide      | Cas limite                | 0                         | OK              |
| 20  | Distance 1 point         | Cas limite                | 0                         | OK              |
| 21  | Supprimer dernier point  | Edition du parcours       | Route reduite de 1        | OK              |
| 22  | Supprimer sur route vide | Cas limite                | Pas d'erreur              | OK              |
| 23  | clearRoute               | Reset complet             | Route vide, recording off | OK              |

### Enregistrement de la route

| #   | Ce qu'on teste              | Pourquoi on teste  | Resultat attendu                        | Resultat obtenu |
| --- | --------------------------- | ------------------ | --------------------------------------- | --------------- |
| 24  | Demarrer enregistrement     | Mode interactif    | isRecordingRoute = true, toast info     | OK              |
| 25  | Arreter enregistrement      | Fin du mode        | isRecordingRoute = false, toast success | OK              |
| 26  | Nouvel enregistrement reset | Recommencer a zero | Route vide                              | OK              |

### Fermeture du modal

| #   | Ce qu'on teste | Pourquoi on teste | Resultat attendu   | Resultat obtenu |
| --- | -------------- | ----------------- | ------------------ | --------------- |
| 27  | closeModal     | Annulation        | closed.emit(false) | OK              |

### Gestion des erreurs API

| #   | Ce qu'on teste          | Pourquoi on teste    | Resultat attendu          | Resultat obtenu |
| --- | ----------------------- | -------------------- | ------------------------- | --------------- |
| 28  | Erreur API avec message | Feedback utilisateur | Toast avec message erreur | OK              |
| 29  | Erreur API sans message | Cas fallback         | Toast "Erreur inconnue"   | OK              |

---

## Cas NON testes (et pourquoi)

- **Interactions carte Leaflet** : Necessite un mock complexe de L.Map, mieux teste en E2E
- **addMarkerToMap / updateRouteLine** : Methodes privees utilisant Leaflet directement
- **ngOnInit / ngOnDestroy** : Lifecycle hooks avec subscriptions, testes indirectement

---

## Pourquoi ces tests sont importants

Ce composant est **critique** car :

1. Il cree des donnees persistantes en base
2. Les erreurs de validation peuvent causer des donnees corrompues
3. La coherence temporelle (dates) est essentielle pour le fonctionnement de l'evenement
4. Les vitesses min/max sont utilisees pour le calcul des temps de passage
