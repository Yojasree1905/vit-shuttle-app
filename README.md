# VIT Shuttle Tracker - React Application

A modern, real-time shuttle tracking and booking system for VIT built with React, Vite, and Firebase.

## Features

✨ **Authentication**
- Email/password registration and login via Firebase Authentication
- User profile management with avatars
- Secure logout functionality

🚌 **Shuttle Booking**
- Route selection with visual display
- Manual or auto seat selection
- Real-time seat availability
- VIT Credits or Cash payment options

🎫 **Ticket Management**
- Digital ticket generation with QR code
- Interactive route map using Leaflet
- Booking confirmation and details

📍 **Real-time Tracking**
- Live shuttle location updates
- Interactive campus map
- Estimated arrival times
- Driver and availability information

👤 **User Profile**
- Booking statistics
- Transaction history (real-time updates via Firestore)
- Most travelled routes
- Credit balance tracking

## Tech Stack

- **Frontend**: React 18 + Vite
- **Backend**: Firebase (Authentication, Firestore, Storage)
- **Maps**: Leaflet.js with React-Leaflet
- **Styling**: Custom CSS with dark theme
- **Icons**: Font Awesome 6

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Firebase account

## Installation

### 1. Clone or Navigate to the Project

```bash
cd "c:\Users\yoju1\OneDrive\Desktop\vit shuttle tracker\vit-shuttle-app"
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project (or use an existing one)
3. Enable **Authentication** with Email/Password provider
4. Create a **Firestore Database** in production mode
5. (Optional) Enable **Storage** for user avatars
6. Go to Project Settings > General > Your apps
7. Copy your Firebase configuration

### 4. Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   copy .env.example .env
   ```

2. Open `.env` and fill in your Firebase credentials:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key_here
   VITE_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
   ```

### 5. Set Up Firestore Database

Create the following collections in Firestore:

**users** collection:
```json
{
  "name": "string",
  "email": "string",
  "credits": "number",
  "totalBookings": "number",
  "totalSpent": "number",
  "joined": "timestamp"
}
```

**transactions** collection:
```json
{
  "userId": "string",
  "userEmail": "string",
  "route": "string",
  "from": "string",
  "to": "string",
  "seats": ["array"],
  "amount": "number",
  "paymentMethod": "string",
  "timestamp": "timestamp"
}
```

**Optional - shuttles** collection (for bonus feature):
```json
{
  "shuttleId": "string",
  "driver": "string",
  "currentLocation": {
    "lat": "number",
    "lng": "number"
  },
  "availableSeats": "number",
  "route": "string",
  "lastUpdated": "timestamp"
}
```

### 6. Set Up Firestore Security Rules

In Firebase Console > Firestore Database > Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Transactions collection
    match /transactions/{transactionId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
      allow update, delete: if request.auth != null && resource.data.userId == request.auth.uid;
    }
    
    // Shuttles collection (read-only for tracking)
    match /shuttles/{shuttleId} {
      allow read: if true;
      allow write: if false; // Only admin/backend can write
    }
  }
}
```

## Running the Application

### Development Mode

```bash
npm run dev
```

The app will be available at: **http://localhost:5173**

### Production Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
vit-shuttle-app/
├── public/
├── src/
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── Navigation.jsx
│   │   ├── LoginRegister.jsx
│   │   ├── Booking.jsx
│   │   ├── SeatSelection.jsx
│   │   ├── Payment.jsx
│   │   ├── Ticket.jsx
│   │   ├── Tracking.jsx
│   │   └── Profile.jsx
│   ├── contexts/
│   │   └── AuthContext.jsx
│   ├── firebase/
│   │   └── config.js
│   ├── styles/
│   │   └── global.css
│   ├── utils/
│   │   └── constants.js
│   ├── App.jsx
│   └── main.jsx
├── .env
├── .env.example
├── index.html
├── package.json
└── vite.config.js
```

## Usage

### First Time Setup

1. **Register an Account**
   - Click "Login" in the navigation
   - Click "Register here"
   - Fill in your details (you'll receive 400 credits automatically)

2. **Login**
   - Enter your email and password
   - Click "Login"

3. **Book a Shuttle**
   - Select "From" and "To" locations
   - Choose number of passengers
   - Select auto or manual seat selection
   - Confirm seats
   - Choose payment method (Credits or Cash)
   - Complete payment

4. **View Your Ticket**
   - After payment, your digital ticket is displayed
   - Save or screenshot for boarding

5. **Track Shuttles**
   - Go to "Track Shuttle" tab
   - View real-time shuttle locations on the map

6. **View Profile**
   - Click "Profile" to see:
     - Total bookings and spending
     - Current credit balance
     - Transaction history (updates in real-time)
     - Most travelled routes

## Firebase Realtime Features

The application uses Firestore's real-time listeners for:

- **Transaction History**: Updates automatically when new bookings are made
- **User Credits**: Instantly reflects balance changes
- **Profile Statistics**: Live updates of total bookings and spending

### Bonus: Real-time Shuttle Tracking

To enable live shuttle movement tracking:

1. Create a `shuttles` collection in Firestore
2. Add shuttle documents with coordinates
3. Use a backend service to update shuttle positions periodically
4. The Tracking component will automatically display live updates

## Troubleshooting

### Firebase Connection Issues

- Verify all environment variables are correct
- Check Firebase project settings
- Ensure Firestore and Authentication are enabled

### Build Errors

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Map Not Loading

- Check Leaflet CSS is loaded in index.html
- Verify internet connection for map tiles
- Check browser console for errors

## License

MIT License - feel free to use this project for educational purposes.

## Contributors

Built for VIT students by the community.

## Support

For issues or questions, please create an issue in the repository or contact shuttle@vit.ac.in
