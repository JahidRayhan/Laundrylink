# LaundryLink

A cross-platform laundry marketplace that connects customers with independent laundry businesses and verified delivery partners through a unified digital platform.

Unlike traditional single-business laundry management tools, LaundryLink is a **marketplace**: multiple laundry shops register independently, manage their own services and pricing, and receive orders from customers — while the platform coordinates delivery and verification.

#URL:(https://laundrylinkaapp.netlify.app/)

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Repository Structure](#repository-structure)
- [Prerequisites](#prerequisites)
- [Local Setup](#local-setup)
  - [1. Clone the repo](#1-clone-the-repo)
  - [2. Backend (Node.js + Express + TypeScript)](#2-backend-nodejs--express--typescript)
  - [3. Web Dashboard (React + TypeScript + Vite)](#3-web-dashboard-react--typescript--vite)
  - [4. Mobile App (Flutter)](#4-mobile-app-flutter)
- [Environment Variables](#environment-variables)
- [User Roles](#user-roles)
- [API Overview](#api-overview)
- [License](#license)

## Overview

LaundryLink consists of three applications sharing one backend:

- **Customers** — browse laundry shops, compare prices, schedule pickups, track orders, and leave reviews.
- **Laundry Shop Owners** — manage services, pricing, incoming orders, and view earnings.
- **Delivery Partners** — complete identity verification, accept delivery assignments, and update order status.
- **Admins / Super Admins** — verify shops and delivery partners, configure pricing/zones, and manage platform settings.

## Tech Stack

| Component              | Technology                          |
|-------------------------|--------------------------------------|
| Mobile App              | Flutter (Android & iOS)             |
| Web Frontend            | React + TypeScript + Vite           |
| Backend                 | Node.js + Express.js + TypeScript   |
| Database                | MongoDB Atlas                       |
| Authentication          | JWT                                  |
| Password Security       | bcrypt                              |
| State Management (Flutter) | Riverpod                          |
| State Management (React)   | Redux Toolkit                     |
| Maps                    | Google Maps API                     |
| Notifications            | Firebase Cloud Messaging            |
| Image Storage            | Cloudinary                          |

## Repository Structure

```
laundrylink/
├── laundrylink-backend/       # Express + TypeScript REST API
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       └── utils/
├── laundrylink-web/           # React + TypeScript + Vite dashboard
│   └── src/
│       ├── api/
│       ├── components/
│       ├── hooks/
│       ├── pages/
│       ├── store/
│       └── types/
├── laundrylink-mobile/        # Flutter mobile app (Android & iOS)
│   └── lib/
│       ├── core/
│       ├── models/
│       ├── providers/
│       ├── screens/
│       └── widgets/
└── laundrylink-postman-collection/   # Postman collection (not tracked in git)
```

## Prerequisites

Before you begin, make sure you have the following installed:

- [Node.js](https://nodejs.org/) v18 or later, and npm
- [Flutter SDK](https://docs.flutter.dev/get-started/install) (stable channel) with Android Studio / Xcode set up for emulators
- A [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster and connection string
- A [Cloudinary](https://cloudinary.com/) account (for image uploads)
- A [Firebase](https://firebase.google.com/) project (for push notifications)
- A [Google Maps API](https://developers.google.com/maps) key
- Git

## Local Setup

### 1. Clone the repo

```bash
git clone https://github.com/<your-username>/<repo-name>.git
cd <repo-name>
```

### 2. Backend (Node.js + Express + TypeScript)

```bash
cd laundrylink-backend
npm install
cp .env.example .env
```

Fill in `.env` with your own values (see [Environment Variables](#environment-variables) below), then start the dev server:

```bash
npm run dev
```

By default the API should be available at `http://localhost:5000` (check `package.json` / `constants.ts` for the actual port used in this project).

Useful scripts (check `package.json` for the exact names in this repo):

```bash
npm run dev      # start with nodemon/ts-node for local development
npm run build     # compile TypeScript to JavaScript
npm start          # run the compiled production build
npm run seed       # seed the database, if a seed script is configured
```

### 3. Web Dashboard (React + TypeScript + Vite)

```bash
cd laundrylink-web
npm install
cp .env.example .env
```

Set `VITE_API_BASE_URL` (and any other required variables) in `.env` to point at your running backend, e.g.:

```
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the dev server:

```bash
npm run dev
```

Vite will print a local URL (typically `http://localhost:5173`).

### 4. Mobile App (Flutter)

```bash
cd laundrylink-mobile
flutter pub get
```

Update the API base URL used by the app (in `lib/core/constants.dart` or an equivalent config/`.env` file) to point at your backend, for example:

```dart
const String apiBaseUrl = "http://10.0.2.2:5000/api"; // Android emulator loopback
```

Run the app on a connected device or emulator:

```bash
flutter devices     # list available devices/emulators
flutter run
```

## Environment Variables

At minimum, the backend `.env` will need something like:

```
PORT=5000
MONGODB_URI=your-mongodb-atlas-connection-string
JWT_SECRET=your-jwt-secret
JWT_EXPIRES_IN=7d
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
FIREBASE_PROJECT_ID=your-firebase-project-id
GOOGLE_MAPS_API_KEY=your-google-maps-key
```

> Use `.env.example` in each app as the source of truth for required variables — never commit real `.env` files or secrets to git.

## User Roles

| Role | Interface |
|---|---|
| Customer | Flutter mobile app |
| Laundry Shop Owner | React web dashboard |
| Delivery Partner | Flutter mobile app |
| Admin | React web dashboard |
| Super Admin | React web dashboard |

## API Overview

The backend exposes a RESTful API consumed by both the mobile and web apps, e.g.:

| Method | Endpoint |
|---|---|
| POST | `/api/auth/register` |
| POST | `/api/auth/login` |
| GET | `/api/shops` |
| GET | `/api/shops/:id` |
| POST | `/api/orders` |
| GET | `/api/orders` |
| GET | `/api/deliveries` |
| PUT | `/api/admin/verify/shop` |

See the Postman collection (kept locally, not in this repo) for the full set of endpoints.

## License

This project is developed as an undergraduate portfolio project. Add a license of your choice here (e.g. MIT) if you intend to open-source it.
