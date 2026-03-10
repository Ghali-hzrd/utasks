# uTasks - Livrable 1

Application web développée avec Vue 3 et Vite permettant de gérer des tableaux de tâches (boards), des listes et des cartes.

## Prérequis

1. git
2. Node.js (version LTS recommandée)

## Lancer l'application

1. `npm install`
2. `npm run dev`
3. Ouvrir `http://localhost:5173`

## API utilisée

https://utasks-026af75f15a3.herokuapp.com

## Petit guide rapide pour les correcteurs

1. **Accueil /login** : connexion à l'application.
2. **Boards /boards** : affichage des tableaux de l’utilisateur et possibilité d’en créer.
3. **Board /boards/:id** : affichage d’un tableau avec ses listes et ses cartes.
4. **Création de listes** : bouton **Create List** dans un tableau.
5. **Création de cartes** : champ **Add Card** dans chaque liste.
6. **Modification et suppression** : boutons **Edit** et **Delete** disponibles sur les éléments.

## Notes importantes

* L’application communique avec l’API fournie par le cours via `fetch`.
* L’interface est développée avec Vue 3 et Vite et fonctionne dans un navigateur moderne.
