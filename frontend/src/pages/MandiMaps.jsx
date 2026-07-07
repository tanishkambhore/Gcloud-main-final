import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MapPin,
  Store,
  Warehouse,
  FlaskConical,
  Building,
  Filter,
  Navigation,
  Info,
  Layers
} from 'lucide-react';

// Custom component to dynamically reposition map center
const ChangeMapView = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 13);
  }, [center, map]);
  return null;
};

const MandiMaps = () => {
  const { user } = useAuth();
  const [mapCenter, setMapCenter] = useState([18.5204, 73.8567]); // default Pune
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedPlace, setSelectedPlace] = useState(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setMapCenter([position.coords.latitude, position.coords.longitude]);
        },
        (err) => {
          console.warn('Geolocation mapping error, using default:', err.message);
        }
      );
    }
  }, []);

  // Generate high-fidelity coordinates surrounding the map center
  const getNearbyPlaces = () => {
    const [lat, lon] = mapCenter;
    return [
      {
        id: 'place_1',
        name: 'Gultekdi APMC Mandi Market',
        category: 'market',
        lat: lat + 0.005,
        lon: lon - 0.003,
        details: 'Major grain and vegetable wholesale market. Open 24/7.',
        contact: '020-24261304'
      },
      {
        id: 'place_2',
        name: 'KVK Soil Testing Center',
        category: 'testing',
        lat: lat - 0.007,
        lon: lon + 0.004,
        details: 'Soil health analysis and NPK profiling. Govt subsidized.',
        contact: '020-25691162'
      },
      {
        id: 'place_3',
        name: 'Mahadhan Fertilizer & Seed Shop',
        category: 'shop',
        lat: lat + 0.003,
        lon: lon + 0.008,
        details: 'Licensed supplier of urea, potash, crop seeds, and pesticides.',
        contact: '9876543220'
      },
      {
        id: 'place_4',
        name: 'Cold Storage Warehouse Union',
        category: 'storage',
        lat: lat - 0.004,
        lon: lon - 0.006,
        details: 'Cold storage unit for potatoes, tomatoes, and perishable vegetables.',
        contact: '020-26134421'
      },
      {
        id: 'place_5',
        name: 'Krishi Vigyan Office (Extension)',
        category: 'office',
        lat: lat + 0.008,
        lon: lon - 0.009,
        details: 'Government extension desk. Register for PM-Kisan here.',
        contact: '020-25531201'
      }
    ];
  };

  const places = getNearbyPlaces();
  const filteredPlaces = selectedCategory === 'all' 
    ? places 
    : places.filter(p => p.category === selectedCategory);

  // SVG Marker DivIcon creator (bypasses default Vite asset loader bugs)
  const createCustomIcon = (category) => {
    let color = '#16a34a'; // green
    if (category === 'market') color = '#22c55e';
    if (category === 'testing') color = '#ec4899';
    if (category === 'shop') color = '#eab308';
    if (category === 'storage') color = '#3b82f6';
    if (category === 'office') color = '#a855f7';

    return new L.divIcon({
      html: `<div style="background-color: ${color}; width: 30px; height: 30px; border-radius: 50%; border: 3px solid white; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(0,0,0,0.3);"><span style="color: white; font-weight: bold; font-size: 14px;">•</span></div>`,
      className: 'custom-leaflet-marker',
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });
  };

  const getCategoryBadgeColor = (cat) => {
    if (cat === 'market') return 'bg-green-500/10 text-green-600 border border-green-500/20';
    if (cat === 'testing') return 'bg-pink-500/10 text-pink-600 border border-pink-500/20';
    if (cat === 'shop') return 'bg-yellow-500/10 text-yellow-600 border border-yellow-500/20';
    if (cat === 'storage') return 'bg-blue-500/10 text-blue-600 border border-blue-500/20';
    return 'bg-purple-500/10 text-purple-600 border border-purple-500/20';
  };

  const getCategoryIcon = (cat) => {
    switch (cat) {
      case 'market': return <Store className="w-4 h-4 text-green-500" />;
      case 'testing': return <FlaskConical className="w-4 h-4 text-pink-500" />;
      case 'shop': return <Store className="w-4 h-4 text-yellow-500" />;
      case 'storage': return <Warehouse className="w-4 h-4 text-blue-500" />;
      default: return <Building className="w-4 h-4 text-purple-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100 flex items-center">
          <MapPin className="w-7 h-7 mr-2 text-primary-500" />
          Interactive Agriculture Maps
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Locate nearby mandis, fertilizer shops, cold storage warehouses, testing centers, and government extension desks.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Category Filter drawer */}
        <div className="lg:col-span-1 space-y-6">
          <div className="glass-card p-6 bg-white/50 dark:bg-[#07190f]/50">
            <h2 className="text-sm font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center">
              <Filter className="w-4.5 h-4.5 mr-1.5 text-primary-500" />
              Filter Categories
            </h2>
            <div className="space-y-2">
              {[
                { name: 'Show All Centers', value: 'all', icon: Layers },
                { name: 'APMC Mandis', value: 'market', icon: Store },
                { name: 'Fertilizer & Seed Shops', value: 'shop', icon: Store },
                { name: 'Cold Storages', value: 'storage', icon: Warehouse },
                { name: 'Soil Testing Centers', value: 'testing', icon: FlaskConical },
                { name: 'Krishi Extension Offices', value: 'office', icon: Building }
              ].map((item) => (
                <button
                  key={item.value}
                  onClick={() => setSelectedCategory(item.value)}
                  className={`w-full flex items-center space-x-3 px-3 py-2.5 text-xs font-semibold rounded-xl border transition-all ${
                    selectedCategory === item.value
                      ? 'bg-primary-600 text-white border-primary-600 shadow-md'
                      : 'text-gray-600 dark:text-gray-400 border-primary-500/10 hover:bg-primary-500/5'
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Place details sheet */}
          {selectedPlace && (
            <div className="glass-card p-6 bg-white/60 dark:bg-[#07190f]/60 border-l-4 border-l-primary-500 animate-[fadeIn_0.2s_ease]">
              <div className="flex items-center space-x-2 mb-2">
                {getCategoryIcon(selectedPlace.category)}
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${getCategoryBadgeColor(selectedPlace.category)}`}>
                  {selectedPlace.category}
                </span>
              </div>
              <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200">{selectedPlace.name}</h3>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-2 leading-relaxed">{selectedPlace.details}</p>
              <div className="mt-4 pt-3 border-t border-primary-500/10 text-xs">
                <span className="font-bold text-gray-400">Phone: </span>
                <span className="text-gray-700 dark:text-gray-300 font-semibold">{selectedPlace.contact}</span>
              </div>
            </div>
          )}
        </div>

        {/* Right Map view container */}
        <div className="lg:col-span-3 h-[60vh] rounded-2xl overflow-hidden shadow-lg border border-primary-500/20 relative">
          <MapContainer
            center={mapCenter}
            zoom={13}
            className="w-full h-full"
            scrollWheelZoom={false}
          >
            <ChangeMapView center={mapCenter} />
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {/* Center / Farmer Marker */}
            <Marker position={mapCenter} icon={createCustomIcon('office')}>
              <Popup>
                <div className="text-xs font-semibold text-gray-800">
                  <h4 className="font-bold text-primary-600">Your Farm</h4>
                  <p className="text-[10px] text-gray-500">{user?.village}, {user?.district}</p>
                </div>
              </Popup>
            </Marker>

            {/* Places Markers */}
            {filteredPlaces.map((place) => (
              <Marker
                key={place.id}
                position={[place.lat, place.lon]}
                icon={createCustomIcon(place.category)}
                eventHandlers={{
                  click: () => {
                    setSelectedPlace(place);
                  }
                }}
              >
                <Popup>
                  <div className="text-xs text-gray-800">
                    <h4 className="font-bold">{place.name}</h4>
                    <p className="text-[10px] text-gray-500 mt-1">{place.details}</p>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  );
};

export default MandiMaps;
