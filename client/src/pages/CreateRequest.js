import React, { useState } from 'react';
import { requestAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';
import { useNavigate } from 'react-router-dom';

const CreateRequest = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { success, error: showError } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    bloodType: 'O+',
    unitsRequired: 1,
    urgencyLevel: 'medium',
    hospitalName: '',
    hospitalAddress: '',
    city: user?.city || '',
    state: user?.state || '',
    reason: '',
    requiredDate: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.hospitalName || !formData.reason || !formData.requiredDate) {
      showError('Please fill all required fields');
      return;
    }

    setLoading(true);
    try {
      await requestAPI.createRequest(formData);
      success('Request created successfully!');
      navigate('/requests');
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to create request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="main-content">
      <div className="page-header">
        <div className="page-title">Create Blood Request</div>
        <div className="page-subtitle">Submit a new plasma donation request</div>
      </div>

      <div className="card-glass" style={{maxWidth: '600px', margin: '0 auto', padding: '32px'}}>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">🩸 Blood Type Needed</label>
              <select name="bloodType" value={formData.bloodType} onChange={handleChange} className="form-select">
                <option value="O+">O+ (Universal Donor)</option>
                <option value="O-">O- (Rh Negative)</option>
                <option value="A+">A+ Blood</option>
                <option value="A-">A- Blood</option>
                <option value="B+">B+ Blood</option>
                <option value="B-">B- Blood</option>
                <option value="AB+">AB+ Blood</option>
                <option value="AB-">AB- Blood</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">📊 Units Required</label>
              <input
                type="number"
                name="unitsRequired"
                min="1"
                max="10"
                value={formData.unitsRequired}
                onChange={handleChange}
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">🚨 Urgency Level</label>
            <select name="urgencyLevel" value={formData.urgencyLevel} onChange={handleChange} className="form-select">
              <option value="low">🟢 Low — Not urgent</option>
              <option value="medium">🟡 Medium — Needed soon</option>
              <option value="high">🔴 High — Very urgent</option>
              <option value="critical">⛔ Critical — Emergency</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">🏥 Hospital Name *</label>
            <input
              type="text"
              name="hospitalName"
              value={formData.hospitalName}
              onChange={handleChange}
              className="form-input"
              placeholder="Name of hospital or medical facility"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">📍 Full Address</label>
            <input
              type="text"
              name="hospitalAddress"
              value={formData.hospitalAddress}
              onChange={handleChange}
              className="form-input"
              placeholder="Complete hospital address"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">🏘️ City</label>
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
              <label className="form-label">📍 State</label>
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

          <div className="form-group">
            <label className="form-label">📝 Reason for Blood Needed *</label>
            <textarea
              name="reason"
              value={formData.reason}
              onChange={handleChange}
              className="form-input"
              placeholder="Patient condition, medical urgency, etc."
              rows="3"
              required
            ></textarea>
          </div>

          <div className="form-group">
            <label className="form-label">📅 Required Date *</label>
            <input
              type="date"
              name="requiredDate"
              value={formData.requiredDate}
              onChange={handleChange}
              className="form-input"
              required
            />
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary btn-full btn-lg">
            {loading ? '⏳ Creating Request...' : '✅ Create Request 🩸'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateRequest;
