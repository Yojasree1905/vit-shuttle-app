import { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../contexts/AuthContext';

const DebugTransactions = () => {
  const { currentUser } = useAuth();
  const [allTransactions, setAllTransactions] = useState([]);
  const [myTransactions, setMyTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!currentUser) return;

      try {
        // Get ALL transactions (no ordering)
        console.log('Fetching all transactions...');
        const allSnapshot = await getDocs(collection(db, 'transactions'));
        const allTxns = allSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        console.log('All transactions:', allTxns);
        setAllTransactions(allTxns);

        // Get MY transactions (with where but no ordering)
        console.log('Fetching my transactions for userId:', currentUser.uid);
        const myQuery = query(
          collection(db, 'transactions'),
          where('userId', '==', currentUser.uid)
        );
        const mySnapshot = await getDocs(myQuery);
        const myTxns = mySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        console.log('My transactions:', myTxns);
        setMyTransactions(myTxns);

        setLoading(false);
      } catch (error) {
        console.error('Error:', error);
        setLoading(false);
      }
    };

    fetchData();
  }, [currentUser]);

  if (!currentUser) {
    return <div style={{ padding: '20px', color: 'white' }}>Please login first</div>;
  }

  if (loading) {
    return <div style={{ padding: '20px', color: 'white' }}>Loading...</div>;
  }

  return (
    <div style={{ padding: '20px', color: 'white', background: '#1a1a2e', minHeight: '100vh' }}>
      <h2>🐛 Debug: Transaction Database</h2>
      
      <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(0,255,157,0.1)', borderRadius: '8px' }}>
        <h3>Current User Info:</h3>
        <p><strong>User ID:</strong> {currentUser.uid}</p>
        <p><strong>Email:</strong> {currentUser.email}</p>
      </div>

      <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(142,68,173,0.1)', borderRadius: '8px' }}>
        <h3>📊 All Transactions in Database: {allTransactions.length}</h3>
        {allTransactions.length === 0 ? (
          <p style={{ color: '#e74c3c' }}>❌ No transactions found in database! Try booking a shuttle first.</p>
        ) : (
          <pre style={{ fontSize: '12px', overflow: 'auto' }}>
            {JSON.stringify(allTransactions, null, 2)}
          </pre>
        )}
      </div>

      <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(0,255,157,0.1)', borderRadius: '8px' }}>
        <h3>👤 My Transactions: {myTransactions.length}</h3>
        {myTransactions.length === 0 ? (
          <p style={{ color: '#ffc107' }}>⚠️ No transactions for your user ID. Try booking a shuttle!</p>
        ) : (
          <pre style={{ fontSize: '12px', overflow: 'auto' }}>
            {JSON.stringify(myTransactions, null, 2)}
          </pre>
        )}
      </div>

      <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(231,76,60,0.1)', borderRadius: '8px' }}>
        <h3>🔍 Instructions:</h3>
        <ol>
          <li>If "All Transactions" is empty: Book a shuttle to create a transaction</li>
          <li>If "My Transactions" is empty but "All Transactions" has data: Check if userId matches</li>
          <li>Check browser console (F12) for any errors</li>
          <li>Check Firebase Console → Firestore Database to verify data exists</li>
        </ol>
      </div>
    </div>
  );
};

export default DebugTransactions;
