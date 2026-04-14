PROJET ORINOCO - APPLICATION E-COMMERCE
========================================

1. INTRODUCTION
---------------
Orinoco est une application web e-commerce développée en JavaScript vanilla côté frontend,
avec un backend Node.js/Express servant les données produits via une API REST.

Le site propose 3 catégories de produits : caméras vintage, peluches artisanales,
et meubles en bois. L'utilisateur peut parcourir le catalogue, consulter les détails
d'un produit, personnaliser ses choix, ajouter au panier et passer commande.

Un email de confirmation est envoyé automatiquement après chaque commande.


2. ARCHITECTURE DU PROJET
--------------------------
frontend/
  index.html          -> Page d'accueil (liste des produits)
  product.html        -> Page détail d'un produit
  cart.html           -> Page panier + formulaire de commande
  confirmation.html   -> Page de confirmation
  css/style.css       -> Feuille de styles
  js/app.js           -> Logique page d'accueil
  js/product.js       -> Logique page produit
  js/cart.js          -> Logique panier et commande
  js/confirmation.js  -> Logique page confirmation

backend/backend/
  mock-server.js      -> Serveur Express avec données statiques + email
  images/             -> Images des produits


3. LES 4 PAGES
--------------

3.1 Page Liste (index.html + app.js)
  - Récupération des produits via 3 appels API en parallèle avec Promise.all()
  - Filtrage dynamique par catégorie (Tout / Caméras / Peluches / Meubles)
  - Chaque carte redirige vers la page détail avec l'id et la catégorie en paramètres URL

3.2 Page Produit (product.html + product.js)
  - Récupération du produit via fetch() en utilisant l'id passé dans l'URL
  - Affichage des options de personnalisation (objectifs, couleurs, vernis selon la catégorie)
  - Les options sont stockées localement dans le localStorage et ne sont jamais envoyées au serveur
  - Gestion de la quantité (min 1, max 10)
  - Ajout au panier avec détection des doublons

3.3 Page Panier (cart.html + cart.js)
  - Affichage des articles depuis le localStorage
  - Calcul du total et du nombre d'articles
  - Suppression d'articles individuelle
  - Formulaire de commande avec validation :
      * firstName : string, minimum 2 caractères
      * lastName  : string, minimum 2 caractères
      * address   : string, minimum 5 caractères
      * city      : string, minimum 2 caractères
      * email     : string, format email valide (regex)
  - Double validation : formulaire + payload avant envoi

3.4 Page Confirmation (confirmation.html + confirmation.js)
  - Affichage de l'identifiant de commande
  - Affichage du prix total
  - Notification d'envoi de l'email de confirmation
  - Nettoyage du localStorage après affichage


4. COMMUNICATION AVEC L'API
----------------------------
Toutes les requêtes utilisent fetch() avec des Promesses (.then / .catch).

GET /api/cameras       -> Liste des caméras
GET /api/cameras/:id   -> Détail d'une caméra
POST /api/cameras/order -> Commande de caméras

Même structure pour /api/teddies et /api/furniture.

Le payload POST attendu par le serveur :
{
  contact: {
    firstName: "string",
    lastName: "string",
    address: "string",
    city: "string",
    email: "string"
  },
  products: ["id_produit_1", "id_produit_2", ...]
}


5. VALIDATION DES DONNÉES
---------------------------
La validation s'effectue en deux temps :

a. Validation du formulaire (validateForm) :
   Vérifie que chaque champ est présent, non vide, du bon type (string)
   et respecte les contraintes de longueur. L'email est vérifié par regex.

b. Validation du payload (validatePayload) :
   Vérifie la structure complète avant envoi : contact doit être un objet
   avec les 5 champs requis, products doit être un tableau de strings.


6. GESTION DES OPTIONS DE PERSONNALISATION
-------------------------------------------
Les options (objectifs pour caméras, couleurs pour peluches, vernis pour meubles)
sont affichées sur la page produit et le choix de l'utilisateur est stocké
uniquement dans le localStorage. Ces options ne sont jamais incluses dans le
payload envoyé au serveur. C'est un choix de conception : le serveur ne gère
que les produits et les contacts, pas la personnalisation.


7. EMAIL DE CONFIRMATION
-------------------------
Un email HTML est envoyé via Nodemailer (Gmail SMTP) après chaque commande.
Le mail contient : le numéro de commande, le récapitulatif des produits avec
les prix, le total, et l'adresse de livraison.


8. TECHNOLOGIES UTILISÉES
---------------------------
Frontend : HTML5, CSS3 (vanilla), JavaScript (ES5/ES6)
Backend  : Node.js, Express, Nodemailer
Stockage : localStorage (panier côté client)
Design   : Approche minimaliste, fond blanc, typographie Inter


9. LANCEMENT DU PROJET
------------------------
1. Installer les dépendances backend (si nécessaire) :
   cd backend/backend
   npm install

2. Lancer le serveur API :
   cd backend/backend
   node mock-server.js

3. Lancer un serveur HTTP pour le frontend :
   ouvrir un nv terminal
   cd frontend
   python -m http.server 8080

4. Ouvrir http://localhost:8080 dans le navigateur
