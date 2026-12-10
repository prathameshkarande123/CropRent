# CropRent

## Firebase setup

CropRent uses Firebase Authentication and Cloud Firestore. The Firebase Spark (free) plan is sufficient for development and small demos, subject to Firebase usage limits.

1. In the Firebase project configured in `src/firebase.js`, enable Email/Password under Authentication and create a Firestore database.
2. Publish the contents of `firestore.rules` from Firestore Database > Rules. Until these rules are published, the application will not be able to read or write marketplace data.
3. Register a normal account, then use its Firebase Authentication UID to provision an administrator from the Firebase Console. Create `users/{uid}` with `name`, `email`, `village`, `role: "admin"`, and `verified: true`, and create `admins/{uid}` (for example, with `enabled: true`). Admin membership is intentionally not writable by the client.

The current screens cache global marketplace lists, so Firestore rules allow authenticated users to read user profiles and marketplace records. Keep private or sensitive data out of these documents; narrowing read access requires changing those screens to use user-scoped queries.

Profiles still present in this browser's old `localStorage` are copied to Firestore the first time that account signs in. Legacy equipment, bookings, reviews, and notifications are not automatically imported; review or recreate those records after switching to Firestore. Old local admin roles are not trusted or migrated as admin; provision admins through the Firebase Console as described above.

## React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
