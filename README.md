# CropRent — Agricultural Equipment Rental Platform

CropRent connects farmers who need agricultural machinery with verified equipment owners.

## Features

### Farmer
- Search verified equipment by name, location, type, maximum daily price and distance.
- Sort by nearest, price or owner rating.
- Save equipment to a personal favourites list (stored in this browser).
- View equipment descriptions and condition before booking.
- Check existing confirmed rental dates and request a date range.
- View booking status, cancel pending requests, see payment/receipt status and review completed rentals.
- Dashboard with booking and spending summaries.

### Equipment owner
- Create, edit, enable/disable and remove equipment listings.
- Add descriptions and equipment condition.
- Accept/reject booking requests with overlap protection.
- Mark paid rentals completed and view earnings summaries.

### Administrator
- Overview of users, listings, bookings and transaction totals.
- Verify equipment owners and moderate listings.

### Shared
- Firebase Authentication, role-based pages, password reset and in-app notifications.
- Notifications can be marked as read.

## Run locally

1. Install Node.js (LTS).
2. Open this folder in a terminal.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the local URL printed by Vite.

## Build

- `npm run build` creates the production build in `dist/`.
- `npm run preview` serves that build locally.

## Important implementation notes

- Firebase Authentication is used for sign-in. User profiles and marketplace records currently use browser `localStorage`; this means records are local to the browser/device and are not shared between users on different devices. For a real multi-user deployment, move profiles, listings, bookings, reviews and notifications to Firebase Firestore and enforce access with Firestore Security Rules.
- The displayed payment action is a demo workflow only. It changes the booking status locally; it does not charge a real card or transfer money. Integrate a server-side payment provider before production.
- Configure Firebase Authentication's authorized domains and enable Email/Password sign-in in the Firebase console.
- The admin role is currently assigned by the demo email check in `src/db.js`. Replace this with trusted server-side/custom-claim admin provisioning before production.
