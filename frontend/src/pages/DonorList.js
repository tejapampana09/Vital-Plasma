import React, { useEffect, useState, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { userAPI } from '../services/api';
import { useToast } from '../hooks/useToast';

const DonorList = () => {
  const { error: showError } = useToast();
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ bloodType: '', city: '' });
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'map'

  // Generate deterministic coordinates for Swiggy-style demo map
  const getDonorCoords = useCallback((donor) => {
    let seed = 0;
    if (donor._id && donor._id.length > 5) {
      seed = parseInt(donor._id.substring(donor._id.length - 5), 16);
    }
    // New Delhi base coordinates
    const baseLat = 28.6139;
    const baseLng = 77.2090;
    const lat = baseLat + ((seed % 100) - 50) / 800; // spread around
    const lng = baseLng + (((seed * 7) % 100) - 50) / 800;
    return [lat, lng];
  }, []);

  const getCustomIcon = useCallback(() => {
    return L.divIcon({
      className: 'live-donor-marker',
      html: `<div style="width:20px;height:20px;background:var(--plasma-rose);border-radius:50%;border:2px solid #fff;box-shadow:0 0 15px var(--plasma-rose), inset 0 0 5px rgba(255,255,255,0.8); animation: pulse 2s infinite;"></div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10]
    });
  }, []);

  const fetchDonors = useCallback(async () => {
    try {
      const { data } = await userAPI.getDonors(filters);
      setDonors(data.donors);
    } catch (err) {
      showError('Failed to fetch donors');
    } finally {
      setLoading(false);
    }
  }, [filters, showError]);

  useEffect(() => {
    fetchDonors();
  }, [fetchDonors]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  if (loading) return <div className="page"><p>Loading...</p></div>;

  return (
    <div className="main-content">
      <div className="page-header">
        <div className="page-title">Find Donors</div>
        <div className="page-subtitle">Search available plasma donors in your area</div>
      </div>
      
      <div className="filter-row" style={{marginBottom: '28px'}}>
        <div className="card-glass" style={{padding: '16px', display: 'flex', gap: '12px', flexWrap: 'wrap'}}>
          <select name="bloodType" value={filters.bloodType} onChange={handleFilterChange} className="form-select" style={{minWidth: '140px'}}>
            <option value="">All Blood Types</option>
            <option value="O+">O+ Blood</option>
            <option value="O-">O- Blood</option>
            <option value="A+">A+ Blood</option>
            <option value="A-">A- Blood</option>
            <option value="B+">B+ Blood</option>
            <option value="B-">B- Blood</option>
            <option value="AB+">AB+ Blood</option>
            <option value="AB-">AB- Blood</option>
          </select>
          <input
            type="text"
            name="city"
            placeholder="Filter by city or location"
            value={filters.city}
            onChange={handleFilterChange}
            className="form-input"
            style={{minWidth: '200px', flex: 1}}
          />
          <button className="btn btn-primary" onClick={fetchDonors}>
            🔍 Search
          </button>
          
          <div style={{marginLeft: 'auto', display: 'flex', gap: '8px'}}>
            <button 
              className={`btn ${viewMode === 'list' ? 'btn-primary' : 'btn-outline'}`} 
              onClick={() => setViewMode('list')}
            >
              📋 List
            </button>
            <button 
              className={`btn ${viewMode === 'map' ? 'btn-primary' : 'btn-outline'}`} 
              onClick={() => setViewMode('map')}
            >
              🗺️ Map View
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'map' ? (
        <div style={{height: '600px', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--border)', background: '#111'}}>
          <MapContainer center={[28.6139, 77.2090]} zoom={12} style={{height: '100%', width: '100%'}}>
            <TileLayer
              attribution='&copy; <a href="https://carto.com/">CartoDB</a>'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
            {donors.map(donor => (
              <Marker key={donor._id} position={getDonorCoords(donor)} icon={getCustomIcon()}>
                <Popup>
                  <div style={{textAlign: 'center', minWidth: '150px', background: 'var(--bg-card)', color: '#000'}}>
                    <h3 style={{margin: '0 0 5px 0'}}>{donor.fullName}</h3>
                    <p style={{margin: '0', color: 'red', fontWeight: 'bold'}}>{donor.bloodType}</p>
                    <p style={{margin: '5px 0'}}>{donor.city}</p>
                    <button 
                      onClick={() => window.location.href = `/chat?donor=${donor._id}`}
                      style={{background: 'var(--accent-blue)', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', marginTop: '5px', width: '100%'}}
                    >
                      💬 Chat
                    </button>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      ) : (
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px'}}>
        {donors.map(donor => (
          <div key={donor._id} className="card donor-card">
            <div style={{display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px'}}>
              <div className="avatar" style={{fontSize: '1.1rem'}}>{donor.fullName.charAt(0).toUpperCase()}</div>
              <div style={{flex: 1}}>
                <h3 className="donor-info" style={{fontWeight: 600, margin: 0}}>{donor.fullName}</h3>
                <p style={{fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '2px 0'}}>📍 {donor.city}</p>
              </div>
            </div>
            
            <div style={{display: 'flex', gap: '6px', marginBottom: '12px', flexWrap: 'wrap'}}>
              <span className="blood-badge">{donor.bloodType}</span>
              <span className="status-badge" style={{background: 'rgba(0,212,170,0.15)', color: 'var(--accent-teal)', border: '1px solid rgba(0,212,170,0.3)'}}>
                ⭐ {donor.rating.toFixed(1)}
              </span>
            </div>
            
            <div className="meta-item" style={{marginBottom: '12px', fontSize: '0.85rem'}}>
              <span>💉 Donations: <strong>{donor.totalDonations}</strong></span>
            </div>
            
            <button className="btn btn-primary btn-full" onClick={() => window.location.href = `/chat?donor=${donor._id}`}>
              💬 Contact Donor
            </button>
          </div>
        ))}
      </div>
      )}

      {donors.length === 0 && (
        <div className="empty-state" style={{textAlign: 'center', padding: '48px', background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)'}}>
          <div className="icon" style={{fontSize: '48px', marginBottom: '12px'}}>🔍</div>
          <p>No donors found. Try adjusting your filters.</p>
        </div>
      )}
    </div>
  );
};

export default DonorList;
