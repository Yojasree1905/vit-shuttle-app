import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Header from './components/Header';
import Navigation from './components/Navigation';
import LoginRegister from './components/LoginRegister';
import Booking from './components/Booking';
import SeatSelection from './components/SeatSelection';
import Payment from './components/Payment';
import Ticket from './components/Ticket';
import Tracking from './components/Tracking';
import Profile from './components/Profile';
import Analytics from './components/Analytics';
import CreditTopup from './components/CreditTopup';
import DebugTransactions from './components/DebugTransactions';
import './styles/global.css';
import './App.css';

function AppContent() {
  const { currentUser } = useAuth();
  const [activeModule, setActiveModule] = useState(currentUser ? 'booking' : 'login');
  const [bookingData, setBookingData] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [ticketData, setTicketData] = useState(null);

  return (
    <div className="App">
      <Header setActiveModule={setActiveModule} />
      <Navigation activeModule={activeModule} setActiveModule={setActiveModule} />
      
      <div className="container">
        <div className="main-content">
          {activeModule === 'login' && (
            <LoginRegister setActiveModule={setActiveModule} />
          )}
          
          {activeModule === 'booking' && (
            <Booking 
              setActiveModule={setActiveModule} 
              setBookingData={setBookingData}
            />
          )}
          
          {activeModule === 'seatSelection' && (
            <SeatSelection
              bookingData={bookingData}
              setActiveModule={setActiveModule}
              setSelectedSeats={setSelectedSeats}
            />
          )}
          
          {activeModule === 'payment' && (
            <Payment
              bookingData={bookingData}
              selectedSeats={selectedSeats}
              setActiveModule={setActiveModule}
              setTicketData={setTicketData}
            />
          )}
          
          {activeModule === 'ticket' && (
            <Ticket
              ticketData={ticketData}
              setActiveModule={setActiveModule}
            />
          )}
          
          {activeModule === 'tracking' && <Tracking />}
          
          {activeModule === 'profile' && (
            <Profile 
              setActiveModule={setActiveModule}
              setTicketData={setTicketData}
            />
          )}
          
          {activeModule === 'analytics' && <Analytics />}
          
          {activeModule === 'topup' && <CreditTopup />}
          
          {activeModule === 'debug' && <DebugTransactions />}
        </div>
      </div>

      <footer>
        <div className="container">
          <p>&copy; 2023 VIT Shuttle Tracker. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
