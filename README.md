uTasks - Livrable 1
Application web développée avec Vue 3 et Vite permettant de gérer des tableaux de tâches (boards), des listes et des cartes.

prérequis
git
Node.js (version LTS recommandée)

Lancer l'application
npm install
npm run dev
Ouvrir http://localhost:5173

API utilisée
https://utasks-026af75f15a3.herokuapp.com

Petit guide rapide pour les correcteurs
Accueil /login : connexion à l'application.
Boards /boards : affichage des tableaux de l’utilisateur et possibilité d’en créer.
Board /boards/:id : affichage d’un tableau avec ses listes et ses cartes.
Création de listes : bouton Create List dans un tableau.
Création de cartes : champ Add Card dans chaque liste.
Modification et suppression : boutons Edit et Delete disponibles sur les éléments.

Notes importantes
L’application communique avec l’API fournie par le cours via fetch.
L’interface est développée avec Vue 3 et Vite et fonctionne dans un navigateur moderne.
