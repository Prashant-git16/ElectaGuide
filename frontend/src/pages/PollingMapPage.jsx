import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Search, MapPin, Navigation, Info, ExternalLink } from 'lucide-react';

import { PageHeader } from '@components/ui/PageHeader';
import { Card, CardContent } from '@components/ui/Card';
import { Button } from '@components/ui/Button';

// Fix Leaflet default marker icon issue in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Gold Marker
const goldIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-gold.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Mock Polling Stations
const MOCK_STATIONS = [
  { id: 1, name: "Central Library", address: "100 Main St, City Center", lat: 51.505, lng: -0.09, waitTime: "15 mins", accessible: true },
  { id: 2, name: "Community Center", address: "45 West Ave, Westside", lat: 51.51, lng: -0.1, waitTime: "5 mins", accessible: true },
  { id: 3, name: "High School Gym", address: "800 Education Dr, Northville", lat: 51.49, lng: -0.08, waitTime: "45 mins", accessible: false },
  { id: 4, name: "City Hall", address: "1 Government Plaza", lat: 51.508, lng: -0.11, waitTime: "10 mins", accessible: true }
];

// Component to dynamically change map center
function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function PollingMapPage() {
  const [center, setCenter] = useState([51.505, -0.09]); // Default London
  const [userLocation, setUserLocation] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [stations, setStations] = useState(MOCK_STATIONS);

  const locateUser = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLoc = [position.coords.latitude, position.coords.longitude];
          setUserLocation(newLoc);
          setCenter(newLoc);
          // In a real app, we would fetch stations near newLoc here
        },
        (error) => {
          console.error("Error getting location:", error);
          alert("Could not get your location. Please ensure location services are enabled.");
        }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    // Mock geocoding: just shift the map slightly for demo purposes
    if (searchQuery) {
      setCenter([center[0] + 0.01, center[1] + 0.01]);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-theme(spacing.16)-theme(spacing.8))] space-y-4">
      
      <PageHeader 
        title="Find Your Polling Station" 
        description="Locate your assigned polling place, check accessibility options, and view estimated wait times."
      />

      <div className="flex flex-col lg:flex-row gap-6 h-full min-h-[500px]">
        
        {/* ── Sidebar ── */}
        <div className="w-full lg:w-96 flex flex-col gap-4">
          
          <Card className="bg-white dark:bg-midnight-500 shadow-sm border-parchment-300 dark:border-midnight-200/20 flex-shrink-0">
            <CardContent className="p-4">
              <form onSubmit={handleSearch} className="relative mb-3">
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Enter your registered address..."
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-midnight-500/50 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:ring-2 focus:ring-gold-500 outline-none"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              </form>
              
              <Button 
                variant="secondary" 
                className="w-full justify-center bg-navy-50 hover:bg-navy-100 text-navy-600 dark:bg-midnight-200/20 dark:text-white dark:hover:bg-midnight-200/40"
                onClick={locateUser}
              >
                <Navigation size={16} className="mr-2" /> Use my current location
              </Button>
            </CardContent>
          </Card>

          <div className="flex-1 overflow-y-auto pr-2 space-y-3">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Nearby Stations</h3>
            
            {stations.map(station => (
              <Card 
                key={station.id} 
                className="cursor-pointer hover:border-gold-400 transition-colors"
                onClick={() => setCenter([station.lat, station.lng])}
              >
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-semibold text-navy-500 dark:text-white leading-tight">{station.name}</h4>
                    <span className="text-[10px] font-bold bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded text-gray-600 dark:text-gray-300">
                      {station.waitTime} wait
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mb-3">{station.address}</p>
                  
                  <div className="flex items-center gap-2">
                    {station.accessible && (
                      <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-sage-600 dark:text-sage-400 bg-sage-50 dark:bg-sage-900/20 px-1.5 py-0.5 rounded">
                        ADA Accessible
                      </span>
                    )}
                    <a 
                      href={`https://maps.google.com/?q=${station.lat},${station.lng}`} 
                      target="_blank" 
                      rel="noreferrer"
                      className="ml-auto text-xs font-semibold text-gold-600 flex items-center gap-1 hover:underline"
                    >
                      Directions <ExternalLink size={12} />
                    </a>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* ── Map Area ── */}
        <div className="flex-1 bg-gray-200 dark:bg-midnight-500 rounded-3xl overflow-hidden shadow-card border border-parchment-300 dark:border-midnight-200/20 relative z-0 min-h-[400px]">
          
          <MapContainer 
            center={center} 
            zoom={13} 
            scrollWheelZoom={true} 
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              className="map-tiles"
            />
            
            <MapUpdater center={center} />

            {/* User Location Marker */}
            {userLocation && (
              <Marker position={userLocation}>
                <Popup>
                  <div className="text-center font-semibold">Your Location</div>
                </Popup>
              </Marker>
            )}

            {/* Station Markers */}
            {stations.map(station => (
              <Marker key={station.id} position={[station.lat, station.lng]} icon={goldIcon}>
                <Popup className="polling-popup">
                  <div className="font-body">
                    <h3 className="font-bold text-navy-500 text-sm m-0 leading-tight">{station.name}</h3>
                    <p className="text-xs text-gray-500 mt-1 mb-2 leading-tight">{station.address}</p>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-ember-600">Wait: {station.waitTime}</span>
                    </div>
                    <a 
                      href={`https://maps.google.com/?q=${station.lat},${station.lng}`} 
                      target="_blank" 
                      rel="noreferrer"
                      className="block mt-2 text-center text-xs font-bold bg-navy-500 text-white py-1.5 rounded w-full no-underline hover:bg-navy-600"
                    >
                      Get Directions
                    </a>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>

          {/* Overlay Warning */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[400] bg-white/90 dark:bg-midnight-500/90 backdrop-blur text-xs font-semibold px-4 py-2 rounded-full shadow-md flex items-center gap-2 border border-yellow-200 dark:border-yellow-900/30">
            <Info size={14} className="text-yellow-500" />
            <span className="text-gray-700 dark:text-gray-200">Demonstration mode: Showing mock polling stations.</span>
          </div>

        </div>
      </div>
    </div>
  );
}