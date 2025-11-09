import { useState } from 'react';
import { doc, updateDoc, addDoc, collection, increment } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../contexts/AuthContext';
import './CreditTopup.css';

const CreditTopup = () => {
  const { currentUser, userProfile, loadUserProfile } = useAuth();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const quickAmounts = [100, 200, 500, 1000];

  const handleTopup = async (topupAmount) => {
    if (!currentUser) return;

    setLoading(true);
    setMessage({ text: '', type: '' });

    try {
      // Update user credits (1:1 ratio - cash to credits)
      const userRef = doc(db, 'users', currentUser.uid);
      await updateDoc(userRef, {
        credits: increment(topupAmount)
      });

      // Record the transaction
      await addDoc(collection(db, 'transactions'), {
        userId: currentUser.uid,
        userEmail: currentUser.email,
        type: 'topup',
        amount: topupAmount,
        paymentMethod: 'cash',
        description: `Cash to Credits conversion: ₹${topupAmount}`,
        timestamp: new Date().toISOString()
      });

      // Reload user profile
      await loadUserProfile(currentUser.uid);

      setMessage({
        text: `Successfully added ₹${topupAmount} credits!`,
        type: 'success'
      });
      setAmount('');

      setTimeout(() => {
        setMessage({ text: '', type: '' });
      }, 3000);
    } catch (error) {
      console.error('Topup error:', error);
      setMessage({
        text: 'Failed to process topup. Please try again.',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCustomTopup = () => {
    const customAmount = parseInt(amount);
    
    if (!customAmount || customAmount < 10) {
      setMessage({
        text: 'Minimum topup amount is ₹10',
        type: 'error'
      });
      return;
    }

    if (customAmount > 10000) {
      setMessage({
        text: 'Maximum topup amount is ₹10,000',
        type: 'error'
      });
      return;
    }

    handleTopup(customAmount);
  };

  return (
    <div className="module active">
      <h2 className="module-title">Add Credits</h2>

      <div className="topup-container">
        <div className="topup-card">
          <div className="balance-display">
            <div className="balance-icon">
              <i className="fas fa-wallet"></i>
            </div>
            <div className="balance-info">
              <div className="balance-label">Current Balance</div>
              <div className="balance-amount">₹{userProfile?.credits || 0}</div>
            </div>
          </div>

          <div className="conversion-info">
            <i className="fas fa-exchange-alt"></i>
            <p>1:1 Conversion Ratio</p>
            <span>₹1 Cash = ₹1 Credit</span>
          </div>

          {message.text && (
            <div className={`alert alert-${message.type}`}>
              {message.text}
            </div>
          )}

          <div className="quick-amounts">
            <h3>Quick Topup</h3>
            <div className="amount-grid">
              {quickAmounts.map((amt) => (
                <button
                  key={amt}
                  className="amount-btn"
                  onClick={() => handleTopup(amt)}
                  disabled={loading}
                >
                  <span className="amount-value">₹{amt}</span>
                  <span className="amount-label">Add Credits</span>
                </button>
              ))}
            </div>
          </div>

          <div className="custom-amount">
            <h3>Custom Amount</h3>
            <div className="amount-input-group">
              <div className="input-wrapper">
                <span className="currency-symbol">₹</span>
                <input
                  type="number"
                  className="form-control amount-input"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="10"
                  max="10000"
                  disabled={loading}
                />
              </div>
              <button
                className="btn btn-primary"
                onClick={handleCustomTopup}
                disabled={loading || !amount}
              >
                {loading ? (
                  <i className="fas fa-spinner fa-spin"></i>
                ) : (
                  'Add Credits'
                )}
              </button>
            </div>
            <p className="amount-hint">Min: ₹10 | Max: ₹10,000</p>
          </div>

          <div className="topup-benefits">
            <h3>Why Add Credits?</h3>
            <ul>
              <li>
                <i className="fas fa-check-circle"></i>
                <span>Instant booking confirmations</span>
              </li>
              <li>
                <i className="fas fa-check-circle"></i>
                <span>No cash handling during boarding</span>
              </li>
              <li>
                <i className="fas fa-check-circle"></i>
                <span>Track all your expenses digitally</span>
              </li>
              <li>
                <i className="fas fa-check-circle"></i>
                <span>Easy refunds for cancellations</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreditTopup;
