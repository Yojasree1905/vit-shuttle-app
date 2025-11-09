import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { useAuth } from '../contexts/AuthContext';
import { vitLocations } from '../utils/constants';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import './Ticket.css';

const Ticket = ({ ticketData, setActiveModule }) => {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const { userProfile } = useAuth();
  const [travelStatus, setTravelStatus] = useState('in-progress');
  const [timeElapsed, setTimeElapsed] = useState(0);

  useEffect(() => {
    if (ticketData && mapRef.current && !mapInstance.current) {
      initMap();
    }

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [ticketData]);

  // Auto-complete travel after 5 minutes
  useEffect(() => {
    if (!ticketData) return;

    const checkTravelCompletion = async () => {
      const bookingTime = new Date(ticketData.timestamp).getTime();
      const currentTime = Date.now();
      const elapsedMinutes = (currentTime - bookingTime) / (1000 * 60);
      
      setTimeElapsed(Math.floor(elapsedMinutes));

      // Auto-complete after 5 minutes
      if (elapsedMinutes >= 5) {
        setTravelStatus('completed');
        
        // Update ticket status in Firestore
        if (ticketData.id && !ticketData.isUsed) {
          try {
            const ticketRef = doc(db, 'tickets', ticketData.id);
            await updateDoc(ticketRef, {
              isUsed: true,
              completedAt: new Date().toISOString(),
              travelDuration: Math.floor(elapsedMinutes)
            });
          } catch (error) {
            console.error('Error updating ticket status:', error);
          }
        }
      } else {
        setTravelStatus('in-progress');
      }
    };

    // Check immediately
    checkTravelCompletion();

    // Check every 30 seconds
    const interval = setInterval(checkTravelCompletion, 30000);

    return () => clearInterval(interval);
  }, [ticketData]);

  const initMap = () => {
    const fromCoords = vitLocations[ticketData.from];
    const toCoords = vitLocations[ticketData.to];

    const centerLat = (fromCoords.lat + toCoords.lat) / 2;
    const centerLng = (fromCoords.lng + toCoords.lng) / 2;

    mapInstance.current = L.map(mapRef.current).setView([centerLat, centerLng], 16);

    // Light theme map
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '©OpenStreetMap contributors',
      maxZoom: 20
    }).addTo(mapInstance.current);

    const locationIcon = L.divIcon({
      className: 'location-marker',
      html: '<i class="fas fa-map-marker-alt" style="color: #8e44ad; font-size: 28px; text-shadow: 0 2px 4px rgba(0,0,0,0.3)"></i>',
      iconSize: [30, 30],
      iconAnchor: [15, 30]
    });

    L.marker([fromCoords.lat, fromCoords.lng], { icon: locationIcon })
      .addTo(mapInstance.current)
      .bindPopup(`<b style="color: #8e44ad">From:</b> ${fromCoords.name}`)
      .openPopup();

    L.marker([toCoords.lat, toCoords.lng], { icon: locationIcon })
      .addTo(mapInstance.current)
      .bindPopup(`<b style="color: #8e44ad">To:</b> ${toCoords.name}`);

    L.polyline(
      [
        [fromCoords.lat, fromCoords.lng],
        [toCoords.lat, toCoords.lng]
      ],
      {
        color: '#8e44ad',
        weight: 5,
        opacity: 0.8,
        dashArray: '10, 10',
        shadowColor: '#000',
        shadowBlur: 4
      }
    ).addTo(mapInstance.current);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const generateBookingId = () => {
    if (ticketData?.bookingId) {
      return ticketData.bookingId.substring(0, 12).toUpperCase();
    }
    return 'VIT' + new Date().getTime().toString().substring(5);
  };

  const getRemainingTime = () => {
    const minutesLeft = Math.max(0, 5 - timeElapsed);
    if (minutesLeft === 0) {
      return 'Travel Completed';
    }
    return `${minutesLeft} min until completion`;
  };

  return (
    <div className="module active">
      <h2 className="module-title">Your Booking Confirmation</h2>
      
      {/* Travel Status Banner */}
      <div className={`travel-status-banner ${travelStatus}`}>
        <div className="status-content">
          {travelStatus === 'completed' ? (
            <>
              <i className="fas fa-check-circle"></i>
              <div>
                <strong>Travel Completed!</strong>
                <p>Thank you for using VIT Shuttle Service</p>
              </div>
            </>
          ) : (
            <>
              <i className="fas fa-route"></i>
              <div>
                <strong>Travel In Progress</strong>
                <p>{getRemainingTime()}</p>
              </div>
            </>
          )}
        </div>
        <div className="status-indicator">
          {travelStatus === 'completed' ? (
            <span className="status-badge-large completed">✓ Completed</span>
          ) : (
            <span className="status-badge-large in-progress">
              <i className="fas fa-spinner fa-pulse"></i> In Progress
            </span>
          )}
        </div>
      </div>

      <div className="ticket-container">
        <div className="ticket">
          <div className="ticket-header">
            <h2>VIT Shuttle Ticket</h2>
            <p>Booking ID: <span>{generateBookingId()}</span></p>
          </div>

          <div className="ticket-details">
            <div>
              <p>
                <strong>Passenger:</strong>{' '}
                {userProfile?.name || ticketData?.userEmail?.split('@')[0]}
              </p>
              <p>
                <strong>From:</strong> {vitLocations[ticketData?.from]?.name}
              </p>
              <p>
                <strong>To:</strong> {vitLocations[ticketData?.to]?.name}
              </p>
            </div>
            <div>
              <p>
                <strong>Date:</strong> {formatDate(ticketData?.timestamp)}
              </p>
              <p>
                <strong>Time:</strong> {formatTime(ticketData?.timestamp)}
              </p>
              <p>
                <strong>Seats:</strong> {ticketData?.seats?.join(', ')}
              </p>
            </div>
          </div>

          <div className="ticket-qr">
            <i className="fas fa-qrcode" style={{ fontSize: '100px' }}></i>
            <p>Show this QR code to the driver</p>
          </div>

          <div className="ticket-footer">
            <p>Thank you for using VIT Shuttle Service</p>
            <p>Fare: ₹{ticketData?.amount} | Contact: shuttle@vit.ac.in</p>
          </div>
        </div>

        <div className="map-container">
          <div ref={mapRef} style={{ height: '100%', width: '100%', borderRadius: '12px' }}></div>
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: '30px' }}>
        <button className="btn btn-secondary" onClick={() => setActiveModule('booking')}>
          Book Another Shuttle
        </button>
      </div>
    </div>
  );
};

export default Ticket;
