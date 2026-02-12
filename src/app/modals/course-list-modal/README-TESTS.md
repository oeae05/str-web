# Tests - CourseListModal

## Description du composant

Modal affichant la liste des parcours avec trois modes : selection, suppression, et edition. Permet la suppression avec confirmation.

---

## Tests realises

### modalTitle getter

| #   | Ce qu'on teste  | Pourquoi on teste | Resultat attendu           | Resultat obtenu |
| --- | --------------- | ----------------- | -------------------------- | --------------- |
| 1   | Mode 'delete'   | Titre contextuel  | "Supprimer des parcours"   | OK              |
| 2   | Mode 'edit'     | Titre contextuel  | "Modifier un parcours"     | OK              |
| 3   | Mode 'select'   | Titre contextuel  | "Selectionner un parcours" | OK              |
| 4   | Mode par defaut | Valeur initiale   | Titre selection            | OK              |

### closeModal

| #   | Ce qu'on teste  | Pourquoi on teste    | Resultat attendu | Resultat obtenu |
| --- | --------------- | -------------------- | ---------------- | --------------- |
| 5   | Emission closed | Communication parent | Event emis       | OK              |

### onCourseClick

| #   | Ce qu'on teste       | Pourquoi on teste            | Resultat attendu        | Resultat obtenu |
| --- | -------------------- | ---------------------------- | ----------------------- | --------------- |
| 6   | Click en mode edit   | Comportement specifique      | courseEditSelected emis | OK              |
| 7   | Click en mode select | Comportement specifique      | courseSelected emis     | OK              |
| 8   | Click en mode delete | Meme comportement que select | courseSelected emis     | OK              |

### deleteCourse

| #   | Ce qu'on teste               | Pourquoi on teste     | Resultat attendu           | Resultat obtenu |
| --- | ---------------------------- | --------------------- | -------------------------- | --------------- |
| 9   | stopPropagation              | Eviter click parent   | stopPropagation appele     | OK              |
| 10  | Annulation confirmation      | Securite utilisateur  | Pas de suppression         | OK              |
| 11  | Confirmation acceptee        | Appel API             | deleteCourse appele        | OK              |
| 12  | Mise a jour liste locale     | UX reactive           | Course retiree de la liste | OK              |
| 13  | Emission courseDeleted       | Communication parent  | Event emis avec ID         | OK              |
| 14  | Toast succes                 | Feedback utilisateur  | Message avec nom parcours  | OK              |
| 15  | Erreur API avec message      | Gestion erreur        | Toast erreur specifique    | OK              |
| 16  | Erreur API (exception)       | Gestion erreur reseau | Toast erreur generique     | OK              |
| 17  | Liste non modifiee si erreur | Coherence donnees     | Longueur inchangee         | OK              |
| 18  | Message confirmation         | UX                    | Inclut nom du parcours     | OK              |

### Cas limite

| #   | Ce qu'on teste | Pourquoi on teste | Resultat attendu | Resultat obtenu |
| --- | -------------- | ----------------- | ---------------- | --------------- |
| 19  | Liste vide     | Robustesse        | Pas d'erreur     | OK              |

---

## Cas NON testes (et pourquoi)

- **Affichage template** : Binding simple, pas de logique
- **DatePipe** : Pipe Angular standard, deja teste par le framework
- **TrashIcon** : Reference statique Lucide

---

## Pourquoi ces tests sont importants

La suppression de parcours est une operation **irreversible** :

1. La confirmation evite les suppressions accidentelles
2. Le feedback utilisateur confirme l'action
3. La gestion d'erreur evite les etats incoherents (UI vs BDD)
