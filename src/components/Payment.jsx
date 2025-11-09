import { useState } from 'react';
import { doc, updateDoc, collection, addDoc, increment } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../contexts/AuthContext';
import { vitLocations, PRICE_PER_SEAT } from '../utils/constants';
import './Payment.css';

const Payment = ({ bookingData, selectedSeats, setActiveModule, setTicketData }) => {
  const [paymentMethod, setPaymentMethod] = useState('credits');
  const { currentUser, userProfile, loadUserProfile } = useAuth();

  const amount = (bookingData?.passengers || 1) * PRICE_PER_SEAT;

  const handleConfirmPayment = async () => {
    if (paymentMethod === 'credits' && userProfile?.credits < amount) {
      alert('Insufficient credits. Please choose cash payment or add more credits.');
      return;
    }

    try {
      const bookingId = `BK${Date.now()}`;
      const timestamp = new Date().toISOString();

      // Create booking record
      const booking = {
        bookingId,
        userId: currentUser.uid,
        userEmail: currentUser.email,
        userName: userProfile?.name || 'User',
        route: `${vitLocations[bookingData.from].name} to ${vitLocations[bookingData.to].name}`,
        from: bookingData.from,
        to: bookingData.to,
        fromLocation: vitLocations[bookingData.from].name,
        toLocation: vitLocations[bookingData.to].name,
        seats: selectedSeats,
        passengers: bookingData.passengers,
        amount: amount,
        paymentMethod: paymentMethod,
        status: paymentMethod === 'credits' ? 'confirmed' : 'pending',
        timestamp: timestamp,
        createdAt: timestamp
      };

      await addDoc(collection(db, 'bookings'), booking);

      // Record transaction immediately when payment method is selected
      const transaction = {
        transactionId: `TXN${Date.now()}`,
        bookingId,
        userId: currentUser.uid,
        userEmail: currentUser.email,
        userName: userProfile?.name || 'User',
        type: 'booking',
        route: `${vitLocations[bookingData.from].name} to ${vitLocations[bookingData.to].name}`,
        from: bookingData.from,
        to: bookingData.to,
        seats: selectedSeats,
        amount: amount,
        paymentMethod: paymentMethod,
        status: paymentMethod === 'credits' ? 'completed' : 'pending',
        description: `Shuttle booking - ${vitLocations[bookingData.from].name} to ${vitLocations[bookingData.to].name}`,
        timestamp: timestamp
      };

      await addDoc(collection(db, 'transactions'), transaction);

      // Create digital ticket record
      const ticket = {
        ticketId: `TKT${Date.now()}`,
        bookingId,
        userId: currentUser.uid,
        userEmail: currentUser.email,
        userName: userProfile?.name || 'User',
        route: `${vitLocations[bookingData.from].name} to ${vitLocations[bookingData.to].name}`,
        from: bookingData.from,
        to: bookingData.to,
        fromLocation: vitLocations[bookingData.from].name,
        toLocation: vitLocations[bookingData.to].name,
        fromCoords: { lat: vitLocations[bookingData.from].lat, lng: vitLocations[bookingData.from].lng },
        toCoords: { lat: vitLocations[bookingData.to].lat, lng: vitLocations[bookingData.to].lng },
        seats: selectedSeats,
        passengers: bookingData.passengers,
        amount: amount,
        paymentMethod: paymentMethod,
        status: paymentMethod === 'credits' ? 'confirmed' : 'pending',
        qrCode: bookingId, // QR code data
        validUntil: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Valid for 24 hours
        isUsed: false,
        timestamp: timestamp,
        createdAt: timestamp
      };

      await addDoc(collection(db, 'tickets'), ticket);

      // Update user credits and stats ONLY if paying with credits
      if (paymentMethod === 'credits') {
        const userRef = doc(db, 'users', currentUser.uid);
        await updateDoc(userRef, {
          credits: increment(-amount),
          totalSpent: increment(amount),
          totalBookings: increment(1)
        });
      } else {
        // Just update booking count for cash payments
        const userRef = doc(db, 'users', currentUser.uid);
        await updateDoc(userRef, {
          totalBookings: increment(1)
        });
      }

      // Set ticket data
      setTicketData({
        ...booking,
        bookingId
      });

      // Reload user profile to get updated credits
      await loadUserProfile(currentUser.uid);

      setActiveModule('ticket');
    } catch (error) {
      console.error('Payment error:', error);
      alert('Payment failed. Please try again.');
    }
  };

  return (
    <div className="module active">
      <h2 className="module-title">Complete Your Payment</h2>
      
      <div className="payment-summary">
        <h3>Booking Summary</h3>
        <div className="summary-row">
          <span>Route:</span>
          <span>
            {vitLocations[bookingData?.from]?.name} to {vitLocations[bookingData?.to]?.name}
          </span>
        </div>
        <div className="summary-row">
          <span>Passengers:</span>
          <span>{bookingData?.passengers || 1}</span>
        </div>
        <div className="summary-row">
          <span>Seats:</span>
          <span>{selectedSeats?.join(', ')}</span>
        </div>
        <div className="summary-row summary-total">
          <span>Total Amount:</span>
          <span>₹{amount}</span>
        </div>
      </div>

      <h3>Select Payment Method</h3>
      <div className="payment-options">
        <div
          className={`payment-card ${paymentMethod === 'credits' ? 'selected' : ''}`}
          onClick={() => setPaymentMethod('credits')}
        >
          <i className="fas fa-wallet"></i>
          <h4>VIT Credits</h4>
          <p>Pay using your VIT credits</p>
          <div className="credit-balance">
            Current Balance: ₹{userProfile?.credits || 0}
          </div>
        </div>
        <div
          className={`payment-card ${paymentMethod === 'cash' ? 'selected' : ''}`}
          onClick={() => setPaymentMethod('cash')}
        >
          <i className="fas fa-money-bill-wave"></i>
          <h4>Cash Payment</h4>
          <p>Pay in cash when boarding</p>
        </div>
      </div>

      <button className="btn btn-primary btn-block" onClick={handleConfirmPayment}>
        Confirm Payment
      </button>
    </div>
  );
};

export default Payment;
