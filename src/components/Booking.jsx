import { useState } from 'react';
import { vitLocations } from '../utils/constants';
import './Booking.css';

const Booking = ({ setActiveModule, setBookingData }) => {
  const [fromLocation, setFromLocation] = useState('mens_hostel');
  const [toLocation, setToLocation] = useState('sjt');
  const [passengerCount, setPassengerCount] = useState(1);
  const [seatSelectionMode, setSeatSelectionMode] = useState('manual');

  const handleBookSeats = () => {
    if (fromLocation === toLocation) {
      alert('Please select different locations for from and to');
      return;
    }

    setBookingData({
      from: fromLocation,
      to: toLocation,
      passengers: passengerCount,
      mode: seatSelectionMode
    });

    if (seatSelectionMode === 'auto') {
      // Auto select will be handled in SeatSelection component
      setActiveModule('seatSelection');
    } else {
      setActiveModule('seatSelection');
    }
  };

  return (
    <div className="module active">
      <h2 className="module-title">Book Your Shuttle</h2>
      <div className="booking-card">
        <h3>Select Your Route</h3>
        <div className="route-info">
          <div className="route-from">{vitLocations[fromLocation].name}</div>
          <div className="route-arrow">
            <i className="fas fa-arrow-right"></i>
          </div>
          <div className="route-to">{vitLocations[toLocation].name}</div>
        </div>

        <div className="form-group">
          <label htmlFor="fromLocation">From</label>
          <select
            id="fromLocation"
            className="form-control"
            value={fromLocation}
            onChange={(e) => setFromLocation(e.target.value)}
          >
            {Object.entries(vitLocations).map(([key, location]) => (
              <option key={key} value={key}>
                {location.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="toLocation">To</label>
          <select
            id="toLocation"
            className="form-control"
            value={toLocation}
            onChange={(e) => setToLocation(e.target.value)}
          >
            {Object.entries(vitLocations).map(([key, location]) => (
              <option key={key} value={key}>
                {location.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="passengerCount">Number of Passengers</label>
          <select
            id="passengerCount"
            className="form-control"
            value={passengerCount}
            onChange={(e) => setPassengerCount(parseInt(e.target.value))}
          >
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
          </select>
        </div>

        <h3>Seat Selection</h3>
        <div className="seat-options">
          <div
            className={`option-card ${seatSelectionMode === 'auto' ? 'selected' : ''}`}
            onClick={() => setSeatSelectionMode('auto')}
          >
            <i className="fas fa-magic"></i>
            <h4>Auto Select</h4>
            <p>System will assign the best available seats</p>
          </div>
          <div
            className={`option-card ${seatSelectionMode === 'manual' ? 'selected' : ''}`}
            onClick={() => setSeatSelectionMode('manual')}
          >
            <i className="fas fa-mouse-pointer"></i>
            <h4>Manual Select</h4>
            <p>Choose your preferred seats</p>
          </div>
        </div>

        <button
          className="btn btn-primary btn-block"
          style={{ marginTop: '20px' }}
          onClick={handleBookSeats}
        >
          Book Seats (₹20 per person)
        </button>
      </div>
    </div>
  );
};

export default Booking;
