import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../contexts/AuthContext';
import './Profile.css';

const Profile = ({ setActiveModule, setTicketData }) => {
  const { currentUser, userProfile } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [popularRoutes, setPopularRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!currentUser) return;

    setLoading(true);
    setError(null);

    // Real-time listener for transactions
    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', currentUser.uid),
      orderBy('timestamp', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        console.log('Transactions fetched:', snapshot.docs.length);
        const txns = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        console.log('Transactions:', txns);
        setTransactions(txns);
        calculatePopularRoutes(txns);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching transactions:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        
        // Fallback for missing composite index: query without orderBy, sort in memory
        const fallbackQ = query(
          collection(db, 'transactions'),
          where('userId', '==', currentUser.uid)
        );
        onSnapshot(fallbackQ, (snapshot) => {
          const txns = snapshot.docs
            .map(doc => ({ id: doc.id, ...doc.data() }))
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, 50);
          setTransactions(txns);
          calculatePopularRoutes(txns);
          setLoading(false);
        });
      }
    );

    return () => unsubscribe();
  }, [currentUser]);

  const calculatePopularRoutes = (txns) => {
    const routeCounts = {};
    
    txns.forEach(txn => {
      const route = txn.route;
      routeCounts[route] = (routeCounts[route] || 0) + 1;
    });

    const sorted = Object.entries(routeCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([route, count]) => ({ route, count }));

    setPopularRoutes(sorted);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN');
  };

  const getMemberSince = () => {
    if (userProfile?.joined) {
      const date = new Date(userProfile.joined);
      return `Member since: ${date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}`;
    }
    return 'Member since: Recently';
  };

  const getInitial = () => {
    if (userProfile?.name) {
      return userProfile.name.charAt(0).toUpperCase();
    }
    if (currentUser?.email) {
      return currentUser.email.charAt(0).toUpperCase();
    }
    return 'U';
  };

  const handleTransactionClick = async (txn) => {
    // Only handle booking transactions
    if (txn.type !== 'booking' && txn.type !== undefined) {
      return;
    }

    if (!txn.bookingId) {
      alert('Ticket not found for this transaction');
      return;
    }

    // Fetch the ticket data from Firestore
    try {
      const { collection, query, where, getDocs } = await import('firebase/firestore');
      const ticketsRef = collection(db, 'tickets');
      const q = query(ticketsRef, where('bookingId', '==', txn.bookingId));
      const snapshot = await getDocs(q);

      if (!snapshot.empty) {
        const ticketDoc = snapshot.docs[0];
        const ticketInfo = {
          id: ticketDoc.id,
          ...ticketDoc.data(),
          // Include transaction data for display
          from: txn.from,
          to: txn.to,
          seats: txn.seats,
          amount: txn.amount,
          timestamp: txn.timestamp,
          bookingId: txn.bookingId
        };
        
        setTicketData(ticketInfo);
        setActiveModule('ticket');
      } else {
        alert('Ticket not found. It may have been deleted.');
      }
    } catch (error) {
      console.error('Error fetching ticket:', error);
      alert('Error loading ticket. Please try again.');
    }
  };

  return (
    <div className="module active">
      <h2 className="module-title">Your Profile</h2>
      
      <div className="profile-header">
        <div className="profile-avatar">{getInitial()}</div>
        <div>
          <h2>{userProfile?.name || currentUser?.email?.split('@')[0] || 'User'}</h2>
          <p>{currentUser?.email}</p>
          <p>{getMemberSince()}</p>
        </div>
      </div>

      <div className="profile-stats">
        <div className="stat-card">
          <div className="stat-value">{userProfile?.totalBookings || 0}</div>
          <div className="stat-label">Total Bookings</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">₹{userProfile?.totalSpent || 0}</div>
          <div className="stat-label">Total Amount Spent</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">₹{userProfile?.credits || 0}</div>
          <div className="stat-label">Current Credits</div>
        </div>
      </div>

      <h3>Most Travelled Routes</h3>
      <div className="booking-card">
        {popularRoutes.length > 0 ? (
          popularRoutes.map((item, index) => (
            <p key={index}>
              {index + 1}. {item.route} ({item.count} times)
            </p>
          ))
        ) : (
          <p>No routes travelled yet</p>
        )}
      </div>

      <div className="transaction-history">
        <h3>Transaction History</h3>
        
        {error && (
          <div className="alert alert-error" style={{
            background: 'rgba(231, 76, 60, 0.2)',
            border: '1px solid #e74c3c',
            borderRadius: '8px',
            padding: '15px',
            marginBottom: '20px',
            color: '#e74c3c'
          }}>
            <i className="fas fa-exclamation-triangle"></i> {error}
            <br />
            <small>Check your browser console (F12) for the index creation link.</small>
          </div>
        )}
        
        {loading && !error && (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            <i className="fas fa-spinner fa-spin" style={{ fontSize: '32px', marginBottom: '10px' }}></i>
            <p>Loading transactions...</p>
          </div>
        )}
        
        {!loading && !error && (
          <div className="table-responsive">
          <table className="transaction-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Route/Description</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length > 0 ? (
                transactions.map((txn) => (
                  <tr 
                    key={txn.id}
                    onClick={() => handleTransactionClick(txn)}
                    className={txn.type === 'booking' || !txn.type ? 'clickable-row' : ''}
                    style={{ 
                      cursor: txn.type === 'booking' || !txn.type ? 'pointer' : 'default'
                    }}
                  >
                    <td>{formatDate(txn.timestamp)}</td>
                    <td>
                      <span className={`type-badge type-${txn.type || 'booking'}`}>
                        {txn.type === 'topup' ? 'Top-up' : 'Booking'}
                      </span>
                    </td>
                    <td>{txn.route || txn.description}</td>
                    <td className={txn.type === 'topup' ? 'amount-positive' : 'amount-negative'}>
                      {txn.type === 'topup' ? '+' : '-'}₹{txn.amount}
                    </td>
                    <td>
                      <span className={`payment-badge payment-${txn.paymentMethod}`}>
                        {txn.paymentMethod}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge status-${txn.status || 'completed'}`}>
                        {txn.status || 'completed'}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center' }}>
                    No transactions found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
