# STR-Web

## Installation

Installer la CLI Angular globalement pour utiliser les commandes avec "ng" **_(optionnel)_** :

```bash
npm install -g @angular/cli
```

Installer les dépendances dans la racine du projet :

```bash
npm install
```

## Variables d'environemment

Effectuer un clic droit sur le dossier `src` et ajoutant un `Angular Schematic` de type "environment". Cela créera automatiquement les fichiers `environment.ts` et `environment.prod.ts` dans le dossier `src/environments`.

Dans le fichier `environment.ts`, ajouter les variables d'environnement qui se trouvent dans le Notion du projet.

la structure des fichiers doit ressembler à ceci :

```typescript
export const environment = {
  production: false,
  ...
  // vos autres variables d'environnement ici
};
```

Dans le fichier `environment.prod.ts`, ajouter les mêmes variables d'environnement que dans `environment.ts`, mais en définissant `production` à `true` :

```typescript
export const environment = {
  production: true,
  ...
  // vos autres variables d'environnement ici
};
```

## Démarrer le projet

Pour lancer le serveur de développement :

```bash
ng serve
```

ou

```bash
npm run start
```

Par défaut, l'application sera accessible à l'adresse `http://localhost:4200/`.
Le serveur de développement supporte le rechargement à chaud, donc toute modification du code source sera automatiquement reflétée dans le navigateur.

## Building

Pour compiler le projet pour la production, utilisez la commande suivante :

```bash
ng build
```

ou

```bash
npm run build
```

Les fichiers compilés seront placés dans le répertoire `dist/`.

## Lancement des tests

Pour vérifier que tout fonctionne correctement et que le code est bien implémenté, différents tests sont disponibles.

### Lint

Pour exécuter les vérifications de linting avec ESLint, utilisez la commande suivante :

```bash
ng lint
```

ou

```bash
npm run lint
```

### Format

Pour vérifier le formatage du code avec Prettier, utilisez la commande suivante :

```bash
ng format:check
```

ou

```bash
npm run format:check
```

Pour appliquer le formatage automatiquement, utilisez la commande suivante :

```bash
ng format
```

ou

```bash
npm run format
```

### Tests unitaires

Pour exécuter les tests unitaires avec Karma, utilisez la commande suivante :

```bash
ng test
```

```bash
npm run test --watch=false
```
