import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { vitLocations } from '../utils/constants';
import { db } from '../firebase/config';
import { collection, onSnapshot, query, addDoc, updateDoc, doc, getDocs } from 'firebase/firestore';
import './Tracking.css';

const Tracking = () => {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const shuttleMarkersRef = useRef([]);
  const [shuttles, setShuttles] = useState([]);
  const [selectedShuttle, setSelectedShuttle] = useState(null);

  const locationArray = Object.values(vitLocations);

  // Initialize shuttles in Firestore (run once)
  useEffect(() => {
    initializeShuttles();
  }, []);

  // Listen to real-time shuttle updates
  useEffect(() => {
    const q = query(collection(db, 'shuttles'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const shuttleData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setShuttles(shuttleData);
      if (!selectedShuttle && shuttleData.length > 0) {
        setSelectedShuttle(shuttleData[0]);
      }
    });

    return () => unsubscribe();
  }, []);

  const initializeShuttles = async () => {
    try {
      const shuttlesRef = collection(db, 'shuttles');
      
      // Check if shuttles already exist
      const snapshot = await getDocs(query(shuttlesRef));
      
      if (snapshot.empty) {
        console.log('No shuttles found, creating 7 shuttles...');
        
        // Create 7 shuttles with different data
        const shuttleData = [
          {
            pnr: 'VIT-SH-001',
            shuttleNumber: 'SHUTTLE_01',
            driver: 'Rajesh Kumar',
            contact: '+91 98765 43210',
            capacity: 40,
            availableSeats: 12,
            currentLocation: { lat: 12.9692, lng: 79.1559 },
            currentLocationName: 'Main Gate',
            status: 'active',
            mostTravelledRoutes: [
              { route: 'Mens Hostel - SJT', count: 245 },
              { route: 'Main Gate - Academic Block', count: 198 },
              { route: 'SJT - TT', count: 167 }
            ],
            createdAt: new Date()
          },
          {
            pnr: 'VIT-SH-002',
            shuttleNumber: 'SHUTTLE_02',
            driver: 'Suresh Babu',
            contact: '+91 98765 43211',
            capacity: 40,
            availableSeats: 8,
            currentLocation: { lat: 12.9712, lng: 79.1589 },
            currentLocationName: 'SJT',
            status: 'active',
            mostTravelledRoutes: [
              { route: 'SJT - AB', count: 312 },
              { route: 'Main Gate - SJT', count: 276 },
              { route: 'AB - TT', count: 203 }
            ],
            createdAt: new Date()
          },
          {
            pnr: 'VIT-SH-003',
            shuttleNumber: 'SHUTTLE_03',
            driver: 'Venkatesh M',
            contact: '+91 98765 43212',
            capacity: 40,
            availableSeats: 15,
            currentLocation: { lat: 12.9726, lng: 79.1595 },
            currentLocationName: 'Academic Block',
            status: 'active',
            mostTravelledRoutes: [
              { route: 'AB - Library', count: 289 },
              { route: 'TT - AB', count: 234 },
              { route: 'Library - Main Gate', count: 189 }
            ],
            createdAt: new Date()
          },
          {
            pnr: 'VIT-SH-004',
            shuttleNumber: 'SHUTTLE_04',
            driver: 'Prakash R',
            contact: '+91 98765 43213',
            capacity: 40,
            availableSeats: 20,
            currentLocation: { lat: 12.9742, lng: 79.1601 },
            currentLocationName: 'TT',
            status: 'active',
            mostTravelledRoutes: [
              { route: 'TT - GDN', count: 198 },
              { route: 'SJT - TT', count: 176 },
              { route: 'Main Gate - TT', count: 154 }
            ],
            createdAt: new Date()
          },
          {
            pnr: 'VIT-SH-005',
            shuttleNumber: 'SHUTTLE_05',
            driver: 'Arun Singh',
            contact: '+91 98765 43214',
            capacity: 40,
            availableSeats: 5,
            currentLocation: { lat: 12.9700, lng: 79.1575 },
            currentLocationName: 'Library',
            status: 'active',
            mostTravelledRoutes: [
              { route: 'Library - Mens Hostel', count: 267 },
              { route: 'AB - Library', count: 221 },
              { route: 'Library - SJT', count: 198 }
            ],
            createdAt: new Date()
          },
          {
            pnr: 'VIT-SH-006',
            shuttleNumber: 'SHUTTLE_06',
            driver: 'Mohammed Saleem',
            contact: '+91 98765 43215',
            capacity: 40,
            availableSeats: 18,
            currentLocation: { lat: 12.9680, lng: 79.1548 },
            currentLocationName: 'Mens Hostel',
            status: 'active',
            mostTravelledRoutes: [
              { route: 'Mens Hostel - Main Gate', count: 334 },
              { route: 'Mens Hostel - SJT', count: 298 },
              { route: 'Mens Hostel - AB', count: 245 }
            ],
            createdAt: new Date()
          },
          {
            pnr: 'VIT-SH-007',
            shuttleNumber: 'SHUTTLE_07',
            driver: 'Karthik P',
            contact: '+91 98765 43216',
            capacity: 40,
            availableSeats: 10,
            currentLocation: { lat: 12.9754, lng: 79.1612 },
            currentLocationName: 'GDN',
            status: 'active',
            mostTravelledRoutes: [
              { route: 'GDN - TT', count: 223 },
              { route: 'TT - GDN', count: 201 },
              { route: 'Main Gate - GDN', count: 178 }
            ],
            createdAt: new Date()
          }
        ];

        // Add shuttles to Firestore
        for (const shuttle of shuttleData) {
          await addDoc(shuttlesRef, shuttle);
          console.log(`Created shuttle: ${shuttle.shuttleNumber}`);
        }
        
        console.log('All 7 shuttles created successfully!');
      } else {
        console.log(`Found ${snapshot.size} existing shuttles in database`);
      }
    } catch (error) {
      console.error('Error initializing shuttles:', error);
    }
  };

  // Initialize map
  useEffect(() => {
    if (mapRef.current && !mapInstance.current) {
      initMap();
    }

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  // Update shuttle markers when shuttles data changes
  useEffect(() => {
    if (mapInstance.current && shuttles.length > 0) {
      updateShuttleMarkers();
    }
  }, [shuttles]);

  // Simulate shuttle movement every 8 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      simulateShuttleMovement();
    }, 8000);

    return () => clearInterval(interval);
  }, [shuttles]);

  const initMap = () => {
    mapInstance.current = L.map(mapRef.current).setView([12.9712, 79.1575], 15);

    // Light theme map tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(mapInstance.current);

    // Add location markers
    const locationIcon = L.divIcon({
      className: 'location-marker',
      html: '<i class="fas fa-map-marker-alt" style="color: #8e44ad; font-size: 28px; text-shadow: 0 2px 4px rgba(0,0,0,0.3)"></i>',
      iconSize: [30, 30],
      iconAnchor: [15, 30]
    });

    Object.values(vitLocations).forEach(location => {
      L.marker([location.lat, location.lng], { icon: locationIcon })
        .addTo(mapInstance.current)
        .bindPopup(`<div style="color: #333; font-weight: bold; padding: 5px;">${location.name}</div>`);
    });
  };

  const updateShuttleMarkers = () => {
    // Clear existing shuttle markers
    shuttleMarkersRef.current.forEach(marker => marker.remove());
    shuttleMarkersRef.current = [];

    // Create new markers for each shuttle
    shuttles.forEach((shuttle, index) => {
      const colors = ['#00ff9d', '#ff6b6b', '#4ecdc4', '#ffe66d', '#a8dadc', '#f1a7fe', '#6c5ce7'];
      const color = colors[index % colors.length];

      const shuttleIcon = L.divIcon({
        className: 'shuttle-marker',
        html: `<div style="position: relative;">
          <i class="fas fa-bus" style="color: ${color}; font-size: 26px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.4));"></i>
          <div style="position: absolute; top: -8px; right: -8px; background: #fff; color: #333; border-radius: 50%; width: 18px; height: 18px; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: bold; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">${shuttle.availableSeats}</div>
        </div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 20]
      });

      const marker = L.marker(
        [shuttle.currentLocation.lat, shuttle.currentLocation.lng],
        { icon: shuttleIcon }
      ).addTo(mapInstance.current);

      marker.bindPopup(`
        <div style="color: #333; min-width: 200px;">
          <div style="font-weight: bold; font-size: 14px; margin-bottom: 8px; color: #8e44ad;">${shuttle.shuttleNumber}</div>
          <div style="margin: 4px 0;"><strong>PNR:</strong> ${shuttle.pnr}</div>
          <div style="margin: 4px 0;"><strong>Driver:</strong> ${shuttle.driver}</div>
          <div style="margin: 4px 0;"><strong>Location:</strong> ${shuttle.currentLocationName}</div>
          <div style="margin: 4px 0;"><strong>Available Seats:</strong> <span style="color: ${shuttle.availableSeats > 10 ? 'green' : 'orange'}; font-weight: bold;">${shuttle.availableSeats}/${shuttle.capacity}</span></div>
          <button onclick="document.dispatchEvent(new CustomEvent('selectShuttle', {detail: '${shuttle.id}'}))" style="margin-top: 8px; padding: 6px 12px; background: #8e44ad; color: white; border: none; border-radius: 4px; cursor: pointer; width: 100%;">Track This Shuttle</button>
        </div>
      `);

      marker.on('click', () => {
        setSelectedShuttle(shuttle);
      });

      shuttleMarkersRef.current.push(marker);
    });
  };

  const simulateShuttleMovement = async () => {
    if (shuttles.length === 0) return;

    shuttles.forEach(async (shuttle) => {
      // Randomly move shuttle to a nearby location
      const randomLocation = locationArray[Math.floor(Math.random() * locationArray.length)];
      
      try {
        const shuttleRef = doc(db, 'shuttles', shuttle.id);
        await updateDoc(shuttleRef, {
          currentLocation: {
            lat: randomLocation.lat,
            lng: randomLocation.lng
          },
          currentLocationName: randomLocation.name,
          availableSeats: Math.floor(Math.random() * 30) + 5 // Random seats between 5-35
        });
      } catch (error) {
        console.error('Error updating shuttle location:', error);
      }
    });
  };

  // Handle custom event for selecting shuttle from map popup
  useEffect(() => {
    const handleSelectShuttle = (e) => {
      const shuttleId = e.detail;
      const shuttle = shuttles.find(s => s.id === shuttleId);
      if (shuttle) {
        setSelectedShuttle(shuttle);
      }
    };

    document.addEventListener('selectShuttle', handleSelectShuttle);
    return () => document.removeEventListener('selectShuttle', handleSelectShuttle);
  }, [shuttles]);

  return (
    <div className="module active">
      <h2 className="module-title">
        <i className="fas fa-satellite-dish"></i> Track Live Shuttles
      </h2>
      
      <div className="tracking-container">
        <div className="map-container">
          <div ref={mapRef} style={{ height: '100%', width: '100%', borderRadius: '12px' }}></div>
          <div className="shuttle-count-badge">
            <i className="fas fa-bus"></i> {shuttles.length} Active Shuttles
          </div>
        </div>

        {selectedShuttle && (
          <div className="tracking-info">
            <h3 style={{ color: 'var(--secondary)', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <i className="fas fa-info-circle"></i>
              Shuttle Details
            </h3>

            <div className="info-item">
              <div className="info-label">
                <i className="fas fa-id-card"></i> Shuttle Number
              </div>
              <div className="info-value">{selectedShuttle.shuttleNumber}</div>
            </div>

            <div className="info-item">
              <div className="info-label">
                <i className="fas fa-barcode"></i> PNR Number
              </div>
              <div className="info-value">{selectedShuttle.pnr}</div>
            </div>

            <div className="info-item">
              <div className="info-label">
                <i className="fas fa-user"></i> Driver
              </div>
              <div className="info-value">{selectedShuttle.driver}</div>
            </div>

            <div className="info-item">
              <div className="info-label">
                <i className="fas fa-phone"></i> Contact
              </div>
              <div className="info-value">{selectedShuttle.contact}</div>
            </div>

            <div className="info-item">
              <div className="info-label">
                <i className="fas fa-map-marker-alt"></i> Current Location
              </div>
              <div className="info-value">{selectedShuttle.currentLocationName}</div>
            </div>

            <div className="info-item">
              <div className="info-label">
                <i className="fas fa-chair"></i> Available Seats
              </div>
              <div className="info-value" style={{ 
                color: selectedShuttle.availableSeats > 15 ? '#00ff9d' : selectedShuttle.availableSeats > 5 ? '#ffe66d' : '#ff6b6b',
                fontWeight: 'bold'
              }}>
                {selectedShuttle.availableSeats} / {selectedShuttle.capacity}
              </div>
            </div>

            <div className="info-item">
              <div className="info-label">
                <i className="fas fa-signal"></i> Status
              </div>
              <div className="info-value">
                <span style={{
                  background: selectedShuttle.status === 'active' ? '#00ff9d' : '#ff6b6b',
                  color: '#1a1a2e',
                  padding: '4px 12px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  textTransform: 'uppercase'
                }}>
                  {selectedShuttle.status}
                </span>
              </div>
            </div>

            {selectedShuttle.mostTravelledRoutes && (
              <div className="most-travelled-routes">
                <h4 style={{ color: 'var(--primary)', marginTop: '20px', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <i className="fas fa-route"></i>
                  Most Travelled Routes
                </h4>
                {selectedShuttle.mostTravelledRoutes.map((route, index) => (
                  <div key={index} className="route-stat">
                    <div className="route-name">
                      <span className="route-rank">#{index + 1}</span>
                      {route.route}
                    </div>
                    <div className="route-count">
                      <i className="fas fa-chart-line"></i> {route.count} trips
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {!selectedShuttle && shuttles.length > 0 && (
          <div className="tracking-info">
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'rgba(200,200,220,0.6)' }}>
              <i className="fas fa-hand-pointer" style={{ fontSize: '48px', marginBottom: '20px', color: 'var(--secondary)' }}></i>
              <h3 style={{ color: 'var(--secondary)' }}>Select a Shuttle</h3>
              <p>Click on any bus icon on the map to view its details and tracking information</p>
            </div>
          </div>
        )}

        {shuttles.length === 0 && (
          <div className="tracking-info">
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'rgba(200,200,220,0.6)' }}>
              <i className="fas fa-spinner fa-spin" style={{ fontSize: '48px', marginBottom: '20px', color: 'var(--primary)' }}></i>
              <h3 style={{ color: 'var(--primary)' }}>Loading Shuttles...</h3>
              <p>Fetching real-time shuttle data</p>
            </div>
          </div>
        )}
      </div>

      <div className="shuttle-list">
        <h3 style={{ color: 'var(--secondary)', marginBottom: '15px' }}>
          <i className="fas fa-list"></i> All Shuttles
        </h3>
        <div className="shuttle-grid">
          {shuttles.map((shuttle) => (
            <div 
              key={shuttle.id} 
              className={`shuttle-card ${selectedShuttle?.id === shuttle.id ? 'selected' : ''}`}
              onClick={() => setSelectedShuttle(shuttle)}
            >
              <div className="shuttle-card-header">
                <span className="shuttle-id">{shuttle.shuttleNumber}</span>
                <span className={`shuttle-status ${shuttle.status}`}>
                  {shuttle.status === 'active' ? '🟢' : '🔴'}
                </span>
              </div>
              <div className="shuttle-card-body">
                <div className="shuttle-detail">
                  <i className="fas fa-barcode"></i> {shuttle.pnr}
                </div>
                <div className="shuttle-detail">
                  <i className="fas fa-user"></i> {shuttle.driver}
                </div>
                <div className="shuttle-detail">
                  <i className="fas fa-map-marker-alt"></i> {shuttle.currentLocationName}
                </div>
                <div className="shuttle-detail">
                  <i className="fas fa-chair"></i> 
                  <span style={{ 
                    color: shuttle.availableSeats > 15 ? '#00ff9d' : shuttle.availableSeats > 5 ? '#ffe66d' : '#ff6b6b',
                    fontWeight: 'bold'
                  }}>
                    {shuttle.availableSeats} seats
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Tracking;
