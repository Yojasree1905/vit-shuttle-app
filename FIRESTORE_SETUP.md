# Firestore Database Setup Guide

## Initial Setup Steps

### 1. Create Firebase Project

1. Go to https://console.firebase.google.com/
2. Click "Add project"
3. Name it "VIT Shuttle Tracker" (or your preferred name)
4. Disable Google Analytics (optional)
5. Click "Create project"

### 2. Enable Authentication

1. In Firebase Console, go to **Authentication**
2. Click "Get started"
3. Click on "Email/Password" under Sign-in method
4. Enable "Email/Password"
5. Click "Save"

### 3. Create Firestore Database

1. In Firebase Console, go to **Firestore Database**
2. Click "Create database"
3. Start in **production mode**
4. Choose your location (preferably closest to India)
5. Click "Enable"

### 4. Set Up Collections

The app will automatically create user documents when users register, but you can set up the structure:

#### Collections Structure:

**users/** (auto-created on registration)
- Document ID: User's Firebase Auth UID
- Fields:
  - `name` (string)
  - `email` (string)
  - `credits` (number) - default: 400
  - `totalBookings` (number) - default: 0
  - `totalSpent` (number) - default: 0
  - `joined` (timestamp)

**transactions/** (auto-created on booking)
- Document ID: Auto-generated
- Fields:
  - `userId` (string)
  - `userEmail` (string)
  - `route` (string)
  - `from` (string)
  - `to` (string)
  - `seats` (array)
  - `amount` (number)
  - `paymentMethod` (string)
  - `timestamp` (timestamp)

### 5. Set Up Firestore Security Rules

1. Go to **Firestore Database** > **Rules** tab
2. Replace the rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper functions
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }
    
    // Users collection
    match /users/{userId} {
      // Anyone authenticated can read any user profile
      allow read: if isAuthenticated();
      
      // Users can only create/update their own profile
      allow create: if isOwner(userId);
      allow update: if isOwner(userId);
      
      // No one can delete profiles
      allow delete: if false;
    }
    
    // Transactions collection
    match /transactions/{transactionId} {
      // Users can read their own transactions
      allow read: if isAuthenticated();
      
      // Users can only create transactions for themselves
      allow create: if isAuthenticated() && 
                      request.resource.data.userId == request.auth.uid;
      
      // Users can update/delete only their own transactions
      allow update, delete: if isAuthenticated() && 
                               resource.data.userId == request.auth.uid;
    }
    
    // Shuttles collection (Optional - for real-time tracking)
    match /shuttles/{shuttleId} {
      // Anyone can read shuttle data
      allow read: if true;
      
      // Only admin can write (implement admin check as needed)
      allow write: if false;
    }
  }
}
```

3. Click "Publish"

### 6. Create Firestore Indexes

For better query performance, create these indexes:

1. Go to **Firestore Database** > **Indexes** tab
2. Create a composite index:
   - Collection ID: `transactions`
   - Fields:
     - `userId` (Ascending)
     - `timestamp` (Descending)
   - Query scope: Collection

This index is required for the Profile page to fetch user transactions sorted by date.

### 7. Optional: Enable Firebase Storage

If you want to add user avatar uploads:

1. Go to **Storage** in Firebase Console
2. Click "Get started"
3. Start in production mode
4. Click "Done"
5. Go to **Rules** tab and update:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /avatars/{userId}/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

### 8. Get Firebase Config

1. Go to **Project Settings** (gear icon)
2. Scroll down to "Your apps"
3. Click the web icon (`</>`)
4. Register app with nickname "VIT Shuttle Tracker Web"
5. Copy the firebaseConfig object
6. Paste values into your `.env` file

### 9. Bonus: Real-time Shuttle Tracking Setup

To enable real-time shuttle tracking:

1. In Firestore, create a `shuttles` collection
2. Add sample shuttle documents:

```javascript
// Document ID: shuttle_01
{
  "shuttleId": "SHUTTLE_01",
  "driver": "Rajesh Kumar",
  "currentLocation": {
    "lat": 12.9692,
    "lng": 79.1559,
    "name": "Mens Hostel"
  },
  "route": "Campus Circuit",
  "availableSeats": 15,
  "lastUpdated": <current timestamp>
}
```

3. Update shuttle positions via Firebase Admin SDK from a backend service

### Testing Your Setup

1. Start your app: `npm run dev`
2. Register a new user
3. Check Firestore - you should see:
   - A new document in `users` collection
4. Make a booking
5. Check Firestore - you should see:
   - A new document in `transactions` collection
   - Updated user credits in `users` collection

## Firestore Data Flow

### User Registration
```
Frontend → Firebase Auth → Create User → Firestore (users/)
```

### Booking Flow
```
User Books → Payment → Create Transaction (transactions/) → Update User Stats (users/)
```

### Profile View
```
Real-time Listener → Firestore (transactions/) → Auto-update UI
```

## Useful Firestore Queries

### Get user transactions:
```javascript
const q = query(
  collection(db, 'transactions'),
  where('userId', '==', userId),
  orderBy('timestamp', 'desc'),
  limit(10)
);
```

### Get all transactions for analytics:
```javascript
const q = query(
  collection(db, 'transactions'),
  orderBy('timestamp', 'desc')
);
```

### Update user credits:
```javascript
await updateDoc(doc(db, 'users', userId), {
  credits: increment(-amount),
  totalSpent: increment(amount),
  totalBookings: increment(1)
});
```

## Monitoring

1. Go to **Firestore Database** > **Usage** tab
2. Monitor:
   - Document reads/writes
   - Storage size
   - Network egress

## Cost Considerations

Firebase Free Tier (Spark Plan):
- 50K document reads/day
- 20K document writes/day
- 1GB storage
- 10GB network egress/month

For a student project, this should be more than sufficient!

## Backup Strategy

1. Go to **Firestore Database** > **Backups**
2. Enable automated backups (requires Blaze plan)
3. Or manually export data using Firebase CLI:
   ```bash
   firebase firestore:export gs://your-bucket/backup-$(date +%Y%m%d)
   ```

## Next Steps

- Test all user flows
- Add more VIT campus locations
- Implement shuttle tracking backend
- Add push notifications for shuttle arrivals
- Create admin dashboard for shuttle management
