# Tests - EventDetailsModal

## Description du composant

Modal d'affichage et d'edition des details d'un evenement (titre, description, dates, statut) avec possibilite de suppression.

---

## Tests realises

### 1. Creation du composant

| Ce qu'on teste             | Pourquoi on teste    | Resultat attendu | Resultat obtenu |
| -------------------------- | -------------------- | ---------------- | --------------- |
| Instanciation du composant | Verification de base | Composant cree   | OK              |

### 2. startEditing - Definition du champ

| Ce qu'on teste                                 | Pourquoi on teste                        | Resultat attendu       | Resultat obtenu |
| ---------------------------------------------- | ---------------------------------------- | ---------------------- | --------------- |
| `startEditing('title')` definit `editingField` | Savoir quel champ est en cours d'edition | editingField = 'title' | OK              |

### 3. startEditing - Chargement du titre

| Ce qu'on teste                          | Pourquoi on teste              | Resultat attendu                     | Resultat obtenu |
| --------------------------------------- | ------------------------------ | ------------------------------------ | --------------- |
| Valeur du titre chargee dans editValues | Pre-remplir le champ d'edition | editValues['title'] = 'Concert Test' | OK              |

### 4. startEditing - Chargement de la description

| Ce qu'on teste                   | Pourquoi on teste              | Resultat attendu                  | Resultat obtenu |
| -------------------------------- | ------------------------------ | --------------------------------- | --------------- |
| Valeur de la description chargee | Pre-remplir le champ d'edition | editValues['description'] correct | OK              |

### 5. startEditing - Description vide

| Ce qu'on teste                         | Pourquoi on teste                   | Resultat attendu               | Resultat obtenu |
| -------------------------------------- | ----------------------------------- | ------------------------------ | --------------- |
| Description vide ne cause pas d'erreur | Robustesse avec donnees incompletes | editValues['description'] = '' | OK              |

### 6. startEditing - Description null

| Ce qu'on teste                              | Pourquoi on teste              | Resultat attendu               | Resultat obtenu |
| ------------------------------------------- | ------------------------------ | ------------------------------ | --------------- |
| Description null transformee en chaine vide | Robustesse avec donnees nulles | editValues['description'] = '' | OK              |

### 7. startEditing - Format date debut

| Ce qu'on teste                          | Pourquoi on teste                | Resultat attendu        | Resultat obtenu |
| --------------------------------------- | -------------------------------- | ----------------------- | --------------- |
| Date formatee pour input datetime-local | Compatibilite avec le champ HTML | Format YYYY-MM-DDTHH:mm | OK              |

### 8. startEditing - Format date fin

| Ce qu'on teste                    | Pourquoi on teste                | Resultat attendu        | Resultat obtenu |
| --------------------------------- | -------------------------------- | ----------------------- | --------------- |
| Date de fin formatee correctement | Compatibilite avec le champ HTML | Format YYYY-MM-DDTHH:mm | OK              |

### 9. startEditing - Chargement du statut

| Ce qu'on teste                | Pourquoi on teste                 | Resultat attendu                    | Resultat obtenu |
| ----------------------------- | --------------------------------- | ----------------------------------- | --------------- |
| Statut charge dans editValues | Pre-selectionner le statut actuel | editValues['status'] = 'EN_ATTENTE' | OK              |

### 10. startEditing - Demonstration null

| Ce qu'on teste                          | Pourquoi on teste               | Resultat attendu        | Resultat obtenu |
| --------------------------------------- | ------------------------------- | ----------------------- | --------------- |
| Pas d'edition si demonstration est null | Eviter les erreurs null pointer | editingField reste null | OK              |

### 11. cancelEditing

| Ce qu'on teste                   | Pourquoi on teste                       | Resultat attendu    | Resultat obtenu |
| -------------------------------- | --------------------------------------- | ------------------- | --------------- |
| Annulation de l'edition en cours | Sortir du mode edition sans sauvegarder | editingField = null | OK              |

### 12. closeModal

| Ce qu'on teste                 | Pourquoi on teste                       | Resultat attendu  | Resultat obtenu |
| ------------------------------ | --------------------------------------- | ----------------- | --------------- |
| Emission de l'evenement closed | Notifier le parent pour fermer le modal | Event emit appele | OK              |

### 13. formatDateForInput - Format complet

| Ce qu'on teste                     | Pourquoi on teste                            | Resultat attendu            | Resultat obtenu |
| ---------------------------------- | -------------------------------------------- | --------------------------- | --------------- |
| Conversion ISO vers datetime-local | Le champ HTML necessite ce format specifique | 16 caracteres, contient 'T' | OK              |

### 14. formatDateForInput - Precision horaire

| Ce qu'on teste               | Pourquoi on teste                          | Resultat attendu | Resultat obtenu |
| ---------------------------- | ------------------------------------------ | ---------------- | --------------- |
| Heures et minutes preservees | Ne pas perdre les informations temporelles | Contient '08:45' | OK              |

### 15. deleteEvent - Demonstration null

| Ce qu'on teste                           | Pourquoi on teste  | Resultat attendu             | Resultat obtenu |
| ---------------------------------------- | ------------------ | ---------------------------- | --------------- |
| Pas de suppression si demonstration null | Eviter les erreurs | Pas de confirmation demandee | OK              |

### 16. deleteEvent - Demande confirmation

| Ce qu'on teste                          | Pourquoi on teste                     | Resultat attendu      | Resultat obtenu |
| --------------------------------------- | ------------------------------------- | --------------------- | --------------- |
| Confirmation demandee avant suppression | Eviter les suppressions accidentelles | window.confirm appele | OK              |

### 17. deleteEvent - Annulation par l'utilisateur

| Ce qu'on teste                           | Pourquoi on teste                   | Resultat attendu | Resultat obtenu |
| ---------------------------------------- | ----------------------------------- | ---------------- | --------------- |
| Pas de suppression si utilisateur annule | Respecter le choix de l'utilisateur | Modal non ferme  | OK              |

---

## Cas NON testes (et pourquoi)

- **saveField** : Necessite un mock de EventDetailsService avec Observable, peu de logique testable en dehors de l'appel API
- **Les icones Lucide** : Simples references statiques
- **DatePipe** : Pipe Angular standard deja teste par Angular
