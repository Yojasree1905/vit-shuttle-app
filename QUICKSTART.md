# Quick Start Guide

## Prerequisites Check
- [ ] Node.js installed (v16+)
- [ ] Firebase account created
- [ ] Git installed (optional)

## Step-by-Step Setup

### 1. Install Dependencies (5 minutes)

Open PowerShell in the project directory:

```powershell
cd "c:\Users\yoju1\OneDrive\Desktop\vit shuttle tracker\vit-shuttle-app"
npm install
```

### 2. Firebase Setup (10 minutes)

Follow the detailed guide in `FIRESTORE_SETUP.md` or quick steps:

1. Create Firebase project at https://console.firebase.google.com/
2. Enable **Authentication** (Email/Password)
3. Create **Firestore Database** (production mode)
4. Copy your Firebase config

### 3. Configure Environment (2 minutes)

```powershell
# Copy the example env file
copy .env.example .env

# Open .env in notepad and add your Firebase credentials
notepad .env
```

Paste your Firebase config values into `.env`:
```env
VITE_FIREBASE_API_KEY=your_actual_api_key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
...
```

### 4. Set Firestore Security Rules (3 minutes)

In Firebase Console > Firestore > Rules, paste:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    match /transactions/{transactionId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
      allow update, delete: if request.auth != null && resource.data.userId == request.auth.uid;
    }
  }
}
```

### 5. Create Firestore Index (2 minutes)

In Firebase Console > Firestore > Indexes:

- Collection: `transactions`
- Fields to index:
  - `userId` (Ascending)
  - `timestamp` (Descending)
- Query scope: Collection

### 6. Run the Application

```powershell
npm run dev
```

Open your browser to: **http://localhost:5173**

## First Time Usage

### Register a Test User

1. Click "Login" in navigation
2. Click "Register here"
3. Fill in:
   - Name: Your Name
   - Email: test@vit.ac.in
   - Password: test123 (or your choice)
4. Click "Register"
5. You'll receive 400 credits automatically!

### Make a Test Booking

1. Click "Book Shuttle"
2. Select:
   - From: Mens Hostel
   - To: SJT
   - Passengers: 1
3. Choose "Manual Select"
4. Click "Book Seats"
5. Select a seat (click on any available seat)
6. Click "Confirm Seats"
7. Choose "VIT Credits" as payment
8. Click "Confirm Payment"
9. View your digital ticket!

### Check Your Profile

1. Click "Profile" in navigation
2. You should see:
   - Total Bookings: 1
   - Total Spent: ₹20
   - Credits: ₹380
   - Your transaction in the history table

## Troubleshooting

### "Firebase config not found"
- Check if `.env` file exists
- Verify all VITE_FIREBASE_* variables are set
- Restart dev server after changing .env

### "Permission denied" errors
- Check Firestore security rules are published
- Verify user is logged in
- Check browser console for detailed errors

### Map not loading
- Check internet connection
- Verify Leaflet CSS is loaded in index.html
- Clear browser cache

### Build fails
```powershell
# Clear node_modules and reinstall
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
```

## Project Structure Overview

```
vit-shuttle-app/
├── src/
│   ├── components/        # All UI components
│   ├── contexts/          # React Context (Auth)
│   ├── firebase/          # Firebase config
│   ├── styles/           # Global CSS
│   ├── utils/            # Constants and helpers
│   └── App.jsx           # Main app component
├── .env                  # Your Firebase credentials (DO NOT COMMIT)
├── .env.example          # Template for .env
└── README.md             # Full documentation
```

## Development Commands

```powershell
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## Next Steps

- [ ] Add more campus locations in `src/utils/constants.js`
- [ ] Customize the color scheme in `src/styles/global.css`
- [ ] Add shuttle tracking backend
- [ ] Implement push notifications
- [ ] Add admin dashboard

## Getting Help

- Check `README.md` for detailed documentation
- Check `FIRESTORE_SETUP.md` for Firebase configuration
- Check browser console for error messages
- Check Firebase Console for database issues

## Demo Credentials

For testing, you can use:
- Email: demo@vit.ac.in
- Password: demo123

(You'll need to create this user first through registration)

## Deployment Options

### Vercel (Recommended)
```powershell
npm install -g vercel
vercel
```

### Firebase Hosting
```powershell
npm install -g firebase-tools
npm run build
firebase init hosting
firebase deploy
```

### Netlify
```powershell
npm run build
# Upload dist/ folder to Netlify
```

## Success Checklist

- [ ] App runs on http://localhost:5173
- [ ] Can register new user
- [ ] User gets 400 credits on registration
- [ ] Can book a shuttle
- [ ] Payment deducts credits
- [ ] Ticket is generated
- [ ] Profile shows correct stats
- [ ] Transaction history updates in real-time
- [ ] Map loads properly
- [ ] Tracking shows shuttle location

## Production Checklist

- [ ] Environment variables are secure
- [ ] Firestore security rules are set
- [ ] Firebase Authentication is enabled
- [ ] All components are tested
- [ ] Build completes without errors
- [ ] No console errors in production
- [ ] Analytics enabled (optional)
- [ ] Monitoring set up

Congratulations! 🎉 Your VIT Shuttle Tracker is now running!
