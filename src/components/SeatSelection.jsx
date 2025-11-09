import { useState, useEffect } from 'react';
import './SeatSelection.css';

const SeatSelection = ({ bookingData, setActiveModule, setSelectedSeats }) => {
  const [seats, setSeats] = useState([]);
  const [selected, setSelected] = useState([]);

  useEffect(() => {
    initializeSeats();
  }, []);

  useEffect(() => {
    if (bookingData?.mode === 'auto' && seats.length > 0) {
      autoSelectSeats();
    }
  }, [seats, bookingData]);

  const initializeSeats = () => {
    const seatArray = [];
    for (let i = 0; i < 16; i++) {
      const row = String.fromCharCode(65 + Math.floor(i / 4)); // A, B, C, D
      const number = (i % 4) + 1;
      const seatId = `${row}${number}`;
      
      seatArray.push({
        id: seatId,
        status: Math.random() > 0.7 ? 'occupied' : 'available'
      });
    }
    setSeats(seatArray);
  };

  const autoSelectSeats = () => {
    const availableSeats = seats.filter(seat => seat.status === 'available');
    const toSelect = availableSeats.slice(0, bookingData?.passengers || 1);
    setSelected(toSelect.map(seat => seat.id));
  };

  const handleSeatClick = (seatId, status) => {
    if (status === 'occupied') return;

    if (selected.includes(seatId)) {
      setSelected(selected.filter(id => id !== seatId));
    } else {
      if (selected.length >= (bookingData?.passengers || 1)) {
        alert(`You can only select ${bookingData?.passengers || 1} seat(s)`);
        return;
      }
      setSelected([...selected, seatId]);
    }
  };

  const handleConfirmSeats = () => {
    const requiredSeats = bookingData?.passengers || 1;
    
    if (selected.length !== requiredSeats) {
      alert(`Please select exactly ${requiredSeats} seat(s)`);
      return;
    }

    setSelectedSeats(selected);
    setActiveModule('payment');
  };

  return (
    <div className="module active">
      <h2 className="module-title">Select Your Seats</h2>
      <div className="bus-layout">
        <div className="bus-outline">
          <div className="driver-cabin">
            <i className="fas fa-user"></i> Driver
          </div>
          <div className="seats-grid">
            {seats.map((seat) => (
              <div
                key={seat.id}
                className={`seat ${seat.status} ${selected.includes(seat.id) ? 'selected' : ''}`}
                onClick={() => handleSeatClick(seat.id, seat.status)}
              >
                {seat.id}
              </div>
            ))}
          </div>
        </div>

        <div className="seat-info">
          <div className="seat-legend">
            <div className="legend-item">
              <div className="legend-color available-color"></div>
              <span>Available</span>
            </div>
            <div className="legend-item">
              <div className="legend-color selected-color"></div>
              <span>Selected</span>
            </div>
            <div className="legend-item">
              <div className="legend-color occupied-color"></div>
              <span>Occupied</span>
            </div>
          </div>
          <div>
            <button className="btn btn-primary" onClick={handleConfirmSeats}>
              Confirm Seats
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeatSelection;
