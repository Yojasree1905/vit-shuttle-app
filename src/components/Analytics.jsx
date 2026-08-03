import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';
import './Analytics.css';

const Analytics = () => {
  const [allBookings, setAllBookings] = useState([]);
  const [routeStats, setRouteStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen to all bookings in real-time
    const q = query(collection(db, 'bookings'), orderBy('timestamp', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const bookingsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setAllBookings(bookingsData);
      calculateRouteStats(bookingsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const calculateRouteStats = (bookings) => {
    const routeMap = {};
    
    bookings.forEach(booking => {
      const routeKey = `${booking.fromLocation} → ${booking.toLocation}`;
      
      if (!routeMap[routeKey]) {
        routeMap[routeKey] = {
          route: routeKey,
          count: 0,
          totalPassengers: 0,
          revenue: 0
        };
      }
      
      routeMap[routeKey].count += 1;
      routeMap[routeKey].totalPassengers += booking.passengers || 1;
      routeMap[routeKey].revenue += booking.amount || 0;
    });

    // Convert to array and sort by count
    const stats = Object.values(routeMap)
      .sort((a, b) => b.count - a.count);
    
    setRouteStats(stats);
  };

  const getMaxCount = () => {
    return routeStats.length > 0 ? Math.max(...routeStats.map(r => r.count)) : 1;
  };

  const totalBookings = allBookings.length;
  const totalPassengers = allBookings.reduce((sum, b) => sum + (b.passengers || 1), 0);
  const totalRevenue = allBookings.reduce((sum, b) => sum + (b.amount || 0), 0);

  if (loading) {
    return (
      <div className="module active">
        <div className="loading-container">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="module active">
      <h2 className="module-title">
        <i className="fas fa-chart-line"></i> Route Analytics
      </h2>

      <div className="analytics-summary">
        <div className="stat-card">
          <div className="stat-icon">
            <i className="fas fa-ticket-alt"></i>
          </div>
          <div className="stat-info">
            <div className="stat-value">{totalBookings}</div>
            <div className="stat-label">Total Bookings</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <i className="fas fa-users"></i>
          </div>
          <div className="stat-info">
            <div className="stat-value">{totalPassengers}</div>
            <div className="stat-label">Total Passengers</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <i className="fas fa-rupee-sign"></i>
          </div>
          <div className="stat-info">
            <div className="stat-value">₹{totalRevenue}</div>
            <div className="stat-label">Total Revenue</div>
          </div>
        </div>
      </div>

      <div className="route-chart-container">
        <h3>Most Travelled Routes</h3>
        
        {routeStats.length === 0 ? (
          <div className="no-data">
            <i className="fas fa-chart-bar"></i>
            <p>No booking data available yet</p>
          </div>
        ) : (
          <div className="route-chart">
            {routeStats.map((stat, index) => {
              const percentage = (stat.count / getMaxCount()) * 100;
              
              return (
                <div key={index} className="route-bar-item">
                  <div className="route-info">
                    <div className="route-rank">#{index + 1}</div>
                    <div className="route-details">
                      <div className="route-name">{stat.route}</div>
                      <div className="route-meta">
                        <span>
                          <i className="fas fa-ticket-alt"></i> {stat.count} bookings
                        </span>
                        <span>
                          <i className="fas fa-users"></i> {stat.totalPassengers} passengers
                        </span>
                        <span>
                          <i className="fas fa-rupee-sign"></i> ₹{stat.revenue}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="route-bar-container">
                    <div 
                      className="route-bar" 
                      style={{ width: `${percentage}%` }}
                    >
                      <span className="bar-label">{stat.count}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="recent-bookings">
        <h3>Recent Bookings</h3>
        <div className="bookings-list">
          {allBookings.slice(0, 10).map((booking) => (
            <div key={booking.id} className="booking-card">
              <div className="booking-header">
                <div className="booking-id">
                  <i className="fas fa-hashtag"></i>
                  {booking.bookingId}
                </div>
                <div className={`booking-status status-${booking.status}`}>
                  {booking.status}
                </div>
              </div>
              <div className="booking-route">
                <i className="fas fa-route"></i>
                {booking.fromLocation} → {booking.toLocation}
              </div>
              <div className="booking-details">
                <span>
                  <i className="fas fa-user"></i> {booking.userName}
                </span>
                <span>
                  <i className="fas fa-users"></i> {booking.passengers} pax
                </span>
                <span>
                  <i className="fas fa-rupee-sign"></i> ₹{booking.amount}
                </span>
                <span className={`payment-badge payment-${booking.paymentMethod}`}>
                  {booking.paymentMethod}
                </span>
              </div>
              <div className="booking-time">
                {new Date(booking.timestamp).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
