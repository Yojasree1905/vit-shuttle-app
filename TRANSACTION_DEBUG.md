# 🐛 Transaction Debugging Guide

## Issue: Transactions Not Showing in Profile

Your app is running but transactions aren't appearing. Let's debug this!

## Step 1: Access Debug Page

1. Open browser: **http://localhost:5173/**
2. In the address bar, manually type: **http://localhost:5173/#debug**
3. Or open browser console (F12) and type:
   ```javascript
   window.location.hash = 'debug'
   ```

**Alternative:** Temporarily change this line in `App.jsx`:
```javascript
const [activeModule, setActiveModule] = useState('debug');
```

## Step 2: Check What the Debug Shows

The debug page will tell you:

### Scenario A: "All Transactions: 0"
**Problem:** No transactions exist in database
**Solution:** Book a shuttle first!
1. Go to Book tab
2. Select a route
3. Choose seats
4. Select payment method (Credits or Cash)
5. Confirm booking
6. Check debug page again

### Scenario B: "All Transactions: X" but "My Transactions: 0"
**Problem:** Transactions exist but userId doesn't match
**Solution:** Check the userId in debug output vs transaction userId
- This means transactions were created with different user
- Try logging out and registering a new account
- Then book a shuttle with that account

### Scenario C: Both have data but Profile still empty
**Problem:** Firestore index not created
**Solution:** 
1. Open browser console (F12)
2. Look for error with link to create index
3. Click the link
4. Wait 2-5 minutes for index to build
5. Refresh page

## Step 3: Check Browser Console

Press **F12** → Console tab

Look for:
- ✅ "Transactions fetched: X" → Good!
- ❌ "Error fetching transactions" → Problem!
- ❌ "INDEX REQUIRED" → Create index using link in console

## Step 4: Check Firebase Console

1. Go to: https://console.firebase.google.com/project/vit-shuttle-f03df/firestore
2. Click on "transactions" collection
3. You should see documents there
4. Click on one document
5. Check if it has `userId` field
6. Copy the `userId` value
7. Compare with your current user's UID (shown in debug page)

## Step 5: Common Fixes

### Fix 1: Missing Firestore Index
```
1. Open browser console (F12)
2. You'll see a link like: "https://console.firebase.google.com/project/..."
3. Click it
4. Click "Create Index"
5. Wait 2-5 minutes
6. Refresh app
```

### Fix 2: No Transactions Created
```
1. Make sure you're logged in
2. Book a shuttle ticket
3. Select payment method
4. Click "Confirm Payment"
5. Check debug page again
```

### Fix 3: Wrong User ID
```
This happens if you created transactions with one account
but are logged in with another account.

Solution:
1. Logout
2. Login with same account that created bookings
OR
3. Create new bookings with current account
```

### Fix 4: Firestore Rules Not Published
```
1. Go to: Firebase Console → Firestore → Rules
2. Make sure rules are published
3. Check that transactions collection has:
   allow read: if isAuthenticated();
```

## Step 6: Manual Test

### Test in Browser Console:
```javascript
// Check current user
console.log('Current user:', window.firebase?.auth?.currentUser);

// Try manual query
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from './firebase/config';

const q = query(collection(db, 'transactions'));
const snapshot = await getDocs(q);
console.log('Transactions:', snapshot.docs.map(d => d.data()));
```

## Expected Flow

When you book a shuttle, this should happen:

1. **User books shuttle** 
   ↓
2. **Payment component creates:**
   - 1 document in `bookings/` collection
   - 1 document in `transactions/` collection
   ↓
3. **Transaction document has:**
   ```json
   {
     "userId": "abc123...",
     "userEmail": "you@email.com",
     "amount": 40,
     "type": "booking",
     "status": "completed" or "pending",
     "timestamp": "2024-11-09..."
   }
   ```
   ↓
4. **Profile component queries:**
   - Filters by: `userId == currentUser.uid`
   - Orders by: `timestamp` descending
   - Requires index!
   ↓
5. **Displays in table**

## Quick Checklist

- [ ] Firebase Authentication enabled?
- [ ] Firestore Database created?
- [ ] Security rules published?
- [ ] User logged in?
- [ ] Booking created successfully?
- [ ] Check browser console for errors?
- [ ] Firestore index created?
- [ ] Index build complete (2-5 min)?

## Still Not Working?

### Check these files:

1. **`src/components/Payment.jsx`** (Line ~18-70)
   - Should create transaction with `userId: currentUser.uid`

2. **`src/components/Profile.jsx`** (Line ~14-45)
   - Should query with `where('userId', '==', currentUser.uid)`

3. **Firebase Console → Firestore**
   - Check if documents actually exist
   - Check userId fields match

### Get Detailed Logs:

Open `src/components/Profile.jsx` and the console logs will show:
- "Transactions fetched: X"
- "Transactions: [array]"
- Any errors

## Need More Help?

1. Take screenshot of debug page
2. Take screenshot of browser console (F12)
3. Take screenshot of Firebase Firestore showing transactions collection
4. Check if you see any red errors

---

**After fixing, remove the debug component from App.jsx!**

Change back to:
```javascript
const [activeModule, setActiveModule] = useState(currentUser ? 'booking' : 'login');
```
