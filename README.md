# 🎬 MovieMatch

**MovieMatch** est une application mobile de découverte de films et de compatibilité entre utilisateurs, développée avec Ionic, Angular et Firebase.

Elle permet aux utilisateurs de découvrir des films, de créer une liste de films favoris et de trouver d'autres personnes partageant les mêmes goûts cinématographiques.

## 👥 Membres de l'équipe

- **Wael Ghouma**
- **Wassim Bra**
- **Ahmed Maaoui**

## 📱 Présentation du projet

MovieMatch a pour objectif de rapprocher les passionnés de cinéma grâce à leurs goûts communs.

Les utilisateurs peuvent créer un compte, gérer leur profil, consulter le catalogue de films, ajouter des films à leurs favoris et découvrir d'autres utilisateurs ayant des préférences similaires.

Un administrateur est chargé de gérer le catalogue des films et les comptes des utilisateurs.

## ✨ Fonctionnalités

### 👤 Espace utilisateur

- Inscription et connexion.
- Création et gestion d'un profil personnel.
- Ajout d'une photo de profil.
- Consultation du catalogue des films.
- Ajout et suppression de films dans les favoris.
- Consultation de sa liste de films favoris.
- Recherche d'utilisateurs ayant des goûts cinématographiques similaires.
- Calcul du taux de compatibilité selon les films, les genres, les acteurs et les années de sortie.
- Affichage des utilisateurs ayant un taux de compatibilité supérieur à 75 %.

### 🛠️ Espace administrateur

- Connexion sécurisée en tant qu'administrateur.
- Ajout de nouveaux films.
- Ajout d'affiches de films.
- Consultation de la liste des utilisateurs inscrits.
- Activation et désactivation des comptes utilisateurs.
- Gestion du catalogue des films.

## 🧰 Technologies utilisées

| Technologie | Utilisation |
|---|---|
| Ionic | Développement de l'application mobile |
| Angular | Développement de l'interface |
| TypeScript | Langage de programmation |
| Firebase Authentication | Authentification des utilisateurs |
| Cloud Firestore | Stockage des données |
| Capacitor | Accès aux fonctionnalités natives |
| HTML | Structure des pages |
| SCSS | Mise en forme et design |
| Git et GitHub | Gestion du code source et travail en équipe |

## 📂 Structure du projet

```text
src/
├── app/
│   ├── models/
│   ├── pages/
│   │   ├── admin/
│   │   ├── favorites/
│   │   ├── login/
│   │   ├── matches/
│   │   ├── movies/
│   │   ├── profile/
│   │   └── register/
│   ├── services/
│   ├── shared/
│   ├── guards/
│   └── app.routes.ts
├── assets/
└── theme/
```

## ⚙️ Installation et configuration

### Prérequis

Avant de commencer, assurez-vous d'avoir installé :

- Node.js
- npm
- Ionic CLI
- Git

### 1. Cloner le dépôt GitHub

```bash
git clone https://github.com/waelghouma/gestion-films
```

### 2. Accéder au dossier du projet

```bash
cd gestion-films
```

### 3. Installer les dépendances

```bash
npm install
```

### 4. Configurer Firebase

Configurer les informations de l'application Firebase dans le fichier :

```text
src/app/services/firebase.service.ts
```

Les services suivants doivent être activés dans le projet Firebase :

- Firebase Authentication
- Cloud Firestore

### 5. Lancer l'application

```bash
ionic serve
```

L'application sera accessible localement dans votre navigateur.

## 🔐 Sécurité

- Firebase Authentication assure l'authentification des utilisateurs.
- Les règles de sécurité Firestore protègent les données.
- Les rôles permettent de distinguer les administrateurs des utilisateurs classiques.
- Les comptes désactivés ne peuvent plus accéder aux fonctionnalités protégées de l'application.

## 🎯 Objectif du projet

L'objectif principal de MovieMatch est de proposer une expérience sociale autour du cinéma, en permettant aux utilisateurs de découvrir des personnes qui partagent leurs préférences cinématographiques.

---

**MovieMatch — Trouvez votre partenaire de cinéma ! 🍿**

Projet réalisé par **Wael Ghouma, Wassim Bra et Ahmed Maaoui**.
