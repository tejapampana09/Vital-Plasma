import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';

const ProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const { success, error: showError } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    state: user?.state || '',
    medicalHistory: user?.medicalHistory || ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(formData);
      success('Profile updated successfully!');
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-content">
      <div className="page-header">
        <div className="page-title">My Profile</div>
        <div className="page-subtitle">Manage your account information</div>
      </div>

      <div className="two-col">
        {/* Profile Info Card */}
        <div>
          <div className="section-header">
            <div>
              <div className="section-label">Account</div>
              <h2>Your Information</h2>
            </div>
          </div>
          
          <div className="card-glass">
            <div style={{display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px'}}>
              <div className="avatar" style={{width: '64px', height: '64px', fontSize: '1.5rem'}}>
                {user?.fullName?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 style={{margin: 0, fontSize: '1.2rem'}}>{user?.fullName}</h3>
                <p style={{color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '4px 0'}}>
                  {user?.role === 'donor' ? '🩸 Plasma Donor' : '🏥 Hospital Patient'}
                </p>
              </div>
            </div>

            <div style={{display: 'grid', gap: '12px'}}>
              <div style={{padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)'}}>
                <p style={{fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 4px 0', fontWeight: 600}}>Email</p>
                <p style={{margin: 0, color: 'var(--text-primary)'}}>{user?.email}</p>
              </div>
              
              <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px'}}>
                <div style={{padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)'}}>
                  <p style={{fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 4px 0', fontWeight: 600}}>Blood Type</p>
                  <p style={{margin: 0}}><span className="blood-badge">{user?.bloodType}</span></p>
                </div>
                <div style={{padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)'}}>
                  <p style={{fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 4px 0', fontWeight: 600}}>Rating</p>
                  <p style={{margin: 0, fontSize: '1.1rem'}}>⭐ {user?.rating?.toFixed(1)}</p>
                </div>
              </div>

              {user?.role === 'donor' && (
                <div style={{padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)'}}>
                  <p style={{fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 4px 0', fontWeight: 600}}>Total Donations</p>
                  <p style={{margin: 0, fontSize: '1.4rem', fontWeight: 800, color: 'var(--plasma-rose)'}}>{user?.totalDonations}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div>
          <div className="section-header">
            <div>
              <div className="section-label">Edit</div>
              <h2>Update Details</h2>
            </div>
          </div>

          <div className="card-glass">
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Your full name"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="+91 XXXXX XXXXX"
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Address</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Street address"
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="City"
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">State</label>
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="State"
                  />
                </div>
              </div>
              
              {user?.role === 'donor' && (
                <div className="form-group">
                  <label className="form-label">Medical History</label>
                  <textarea
                    name="medicalHistory"
                    value={formData.medicalHistory}
                    onChange={handleChange}
                    className="form-input"
                    style={{resize: 'vertical', minHeight: '100px'}}
                    placeholder="Any relevant medical history..."
                  ></textarea>
                </div>
              )}
              
              <button type="submit" disabled={loading} className="btn btn-primary btn-full">
                {loading ? '🔄 Updating...' : '✅ Update Profile'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
