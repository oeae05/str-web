# Tests - ExportButtons

## Description du composant

Boutons d'export pour telecharger les donnees de l'evenement au format PDF ou CSV.

---

## Analyse du composant

Ce composant contient 3 methodes :

1. `exportAsPDF()` : Capture l'etat de la carte et envoie une requete POST
2. `exportAsCSV()` : Appelle `downloadFile()` avec un endpoint
3. `downloadFile()` : Methode privee qui fait un appel GET et telecharge le fichier

---

## Decision : Pas de tests supplementaires

### Pourquoi ?

**Aucune logique metier n'est presente dans ce composant.**

Toutes les methodes sont des :

- **Appels HTTP** vers l'API backend
- **Delegations** vers des services (MapService, DownloadService)

Tester ces methodes reviendrait a :

1. Mocker HttpClient, MapService, DownloadService
2. Verifier que les methodes des services sont appelees

Ce type de test :

- N'apporte **aucune valeur metier**
- Teste l'infrastructure Angular plutot que la logique
- Est fragile (change si on refactorise sans changer le comportement)
- Augmente le temps de maintenance

### Ce qui est teste

| Test          | Description                           | Valeur                                      |
| ------------- | ------------------------------------- | ------------------------------------------- |
| should create | Le composant s'instancie correctement | Verifie que les imports et DI sont corrects |

### Ce qui n'est PAS teste (et c'est normal)

| Methode          | Raison de non-test                                           |
| ---------------- | ------------------------------------------------------------ |
| `exportAsPDF()`  | Appel HTTP + capture carte = mocks complexes, pas de logique |
| `exportAsCSV()`  | Simple delegation vers `downloadFile()`                      |
| `downloadFile()` | Appel HTTP + telechargement = pas de logique testable        |

---

## Recommandation

Si on voulait tester les exports, il serait plus pertinent de :

1. **Tester le backend** : Verifier que les endpoints `/export/pdf` et `/export/excel` fonctionnent
2. **Tests E2E** : Verifier que le clic sur les boutons declenche bien un telechargement

Ces tests seraient plus proches du comportement reel et apporteraient plus de confiance.
