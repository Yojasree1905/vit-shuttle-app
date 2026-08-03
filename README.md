# 🚌 VIT Shuttle Tracker - Real-Time Campus Mobility & Booking App

[![React](https://img.shields.io/badge/React-18.2.0-61DAFB.svg?logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.0-646CFF.svg?logo=vite)](https://vitejs.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-10.7-FFCA28.svg?logo=firebase)](https://firebase.google.com/)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9.4-199900.svg?logo=leaflet)](https://leafletjs.org/)
[![Course](https://img.shields.io/badge/Academic%20Project-Introduction%20to%20Innovative%20Projects-purple.svg)]()
[![Build](https://img.shields.io/badge/Build-Passing-brightgreen.svg)]()

**VIT Shuttle Tracker** is a production-ready, full-stack campus transportation platform developed for the **Introduction to Innovative Projects** course at **VIT University**. 

Built with **React 18**, **Vite**, **Firebase (Authentication & Firestore)**, and **Leaflet GIS**, the platform streamlines daily student commuting across campus through real-time shuttle tracking, dynamic 16-seat selection, an integrated credit wallet, digital QR ticketing, and live route analytics.

---

## 📌 Table of Contents

- [✨ Key Features](#-key-features)
- [🏗️ System Architecture](#%EF%B8%8F-system-architecture)
- [📊 Firestore Database Schemas](#-firestore-database-schemas)
- [🔒 Security Rules](#-security-rules)
- [🛠️ Tech Stack](#%EF%B8%8F-tech-stack)
- [📂 Directory Structure](#-directory-structure)
- [🚀 Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation & Local Setup](#installation--local-setup)
  - [Environment Variables](#environment-variables)
  - [Building for Production](#building-for-production)
- [🎓 Academic Context & Author](#-academic-context--author)

---

## ✨ Key Features

* 🔐 **Secure Authentication**: Email & password authentication powered by Firebase Auth with persistent sessions, profile management, and automatic initial credit rewards.
* 🚌 **Smart Route & Seat Booking**: Visual selection across 12 major VIT campus locations (Main Gate, SJT, TT, Mens Hostel, Ladies Hostel, Library, Foodys, etc.) with manual or automated seat allocation across a 16-seat matrix.
* 🎫 **Digital QR Ticket Generation**: Produces instant digital boarding passes with booking validation codes, interactive Leaflet route maps, and boarding details.
* 📍 **Real-Time GIS Shuttle Tracking**: Live Leaflet.js campus map displaying shuttle markers, driver contact details, seat availability, and animated location updates.
* 💳 **VIT Credit Wallet System**: Integrated credit payment gateway with 1:1 cash-to-credit topups, real-time balance updates, and transaction logging.
* 📈 **Live Analytics & Route Insights**: Real-time analytics dashboard tracking total passenger counts, total revenue, popular travel corridors, and user booking history.

---

## 🏗️ System Architecture

```text
┌────────────────────────────────────────────────────────────────────────┐
│                          REACT 18 FRONTEND                             │
│                     (Vite / CSS3 Dark Theme / Leaflet)                 │
│                                                                        │
│  [Auth Context]   [Booking & Seats]   [GIS Map Tracker]   [Analytics]  │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
                                    │ SDK / REST
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                            FIREBASE BACKEND                            │
│                                                                        │
│   ┌───────────────────────────┐      ┌─────────────────────────────┐   │
│   │   Firebase Authentication │      │   Cloud Firestore Database  │   │
│   │   (Email / Pass Auth)     │      │   (Real-time Listeners)     │   │
│   └───────────────────────────┘      └─────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 📊 Firestore Database Schemas

### `users` Collection
```json
{
  "name": "String",
  "email": "String",
  "credits": "Number (Default: 400)",
  "totalBookings": "Number",
  "totalSpent": "Number",
  "joined": "ISO Timestamp String"
}
```

### `bookings` Collection
```json
{
  "bookingId": "String (e.g. BK1700000000)",
  "userId": "String (Firebase UID)",
  "userEmail": "String",
  "userName": "String",
  "route": "String",
  "from": "String (Location key)",
  "to": "String (Location key)",
  "fromLocation": "String",
  "toLocation": "String",
  "seats": ["Array of seat IDs (e.g. ['A1', 'A2'])"],
  "passengers": "Number",
  "amount": "Number",
  "paymentMethod": "String ('credits' | 'cash')",
  "status": "String ('confirmed' | 'pending')",
  "timestamp": "ISO Timestamp String"
}
```

### `transactions` Collection
```json
{
  "transactionId": "String",
  "userId": "String",
  "userEmail": "String",
  "type": "String ('booking' | 'topup')",
  "amount": "Number",
  "paymentMethod": "String",
  "description": "String",
  "timestamp": "ISO Timestamp String"
}
```

### `shuttles` Collection
```json
{
  "shuttleNumber": "String",
  "driver": "String",
  "contact": "String",
  "capacity": "Number",
  "availableSeats": "Number",
  "currentLocation": { "lat": "Number", "lng": "Number" },
  "currentLocationName": "String",
  "status": "String ('active' | 'maintenance')"
}
```

---

## 🔒 Security Rules

In Firebase Console under **Firestore Database > Rules**:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    match /bookings/{bookingId} {
      allow read, write: if request.auth != null;
    }
    match /transactions/{transactionId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
    }
    match /shuttles/{shuttleId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

---

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite 5, JavaScript (ES6+)
- **Backend & Database**: Firebase Auth, Cloud Firestore, Firebase Storage
- **GIS & Maps**: Leaflet 1.9, React-Leaflet
- **Styling**: Vanilla CSS3 with glassmorphism & responsive grid layouts
- **Iconography & Fonts**: Font Awesome 6, Google Fonts (Inter)

---

## 📂 Directory Structure

```text
vit-shuttle-app/
├── public/
├── src/
│   ├── components/
│   │   ├── Analytics.css & Analytics.jsx    # Real-time revenue & route charts
│   │   ├── Booking.css & Booking.jsx        # Route & passenger selector
│   │   ├── CreditTopup.css & CreditTopup.jsx# Wallet topup interface
│   │   ├── Header.css & Header.jsx          # Header with user avatar
│   │   ├── LoginRegister.css & .jsx         # Auth forms
│   │   ├── Navigation.css & Navigation.jsx  # Bottom navigation bar
│   │   ├── Payment.css & Payment.jsx        # Payment processing
│   │   ├── Profile.css & Profile.jsx        # User profile & transaction history
│   │   ├── SeatSelection.css & .jsx         # 16-seat interactive grid
│   │   ├── Ticket.css & Ticket.jsx          # Digital ticket & QR preview
│   │   └── Tracking.css & Tracking.jsx      # GIS shuttle map tracking
│   ├── contexts/
│   │   └── AuthContext.jsx                  # Firebase Auth context & provider
│   ├── firebase/
│   │   └── config.js                        # Firebase app initialization
│   ├── styles/
│   │   └── global.css                       # Modern dark theme styles
│   ├── utils/
│   │   └── constants.js                     # Campus locations & coordinates
│   ├── App.css & App.jsx                    # Core app routing logic
│   └── main.jsx                             # React DOM entrypoint
├── .env.example                             # Environment variables template
├── .gitignore                               # Git ignore configuration
├── index.html                               # HTML entry template
├── package.json                             # Dependencies & scripts
├── vite.config.js                           # Vite bundler configuration
└── README.md                                # Master project documentation
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v16.0 or higher
- **npm** v8.0 or higher

### Installation & Local Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/Yojasree1905/vit-shuttle-app.git
   cd vit-shuttle-app
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   Create a `.env` file in the root folder based on `.env.example`:
   ```bash
   cp .env.example .env
   ```

4. **Launch development server**:
   ```bash
   npm run dev
   ```
   > The application will start at `http://localhost:5173`.

### Environment Variables

Fill in your Firebase web app credentials in `.env`:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

### Building for Production

To create an optimized production build:

```bash
npm run build
```

To preview the built assets locally:

```bash
npm run preview
```

---

## 🎓 Academic Context & Author

Developed for the course **Introduction to Innovative Projects** at **VIT University**.

- **Developer**: Yojasree (`Yojasree1905`)
- **Institution**: Vellore Institute of Technology (VIT), Vellore
- **License**: MIT License
