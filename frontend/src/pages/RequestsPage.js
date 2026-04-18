import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { requestAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';

const RequestsPage = () => {
  const { user } = useAuth();
  const { success, error: showError } = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const navigate = useNavigate();

  const handleSelectDonor = async (requestId, donorId) => {
    try {
      await requestAPI.selectDonor({ requestId, donorId });
      success('Donor accepted and matched');
      fetchRequests();
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to accept donor');
    }
  };

  const handleOpenChat = (recipientId) => {
    if (!recipientId) return;
    navigate(`/chat/${recipientId}`);
  };

  const fetchRequests = useCallback(async () => {
    try {
      if (user?.role === 'patient') {
        const { data } = await requestAPI.getUserRequests();
        setRequests(data.requests);
      } else {
        const { data } = await requestAPI.getAllRequests();
        setRequests(data.requests);
      }
    } catch (err) {
      showError('Failed to fetch requests');
    } finally {
      setLoading(false);
    }
  }, [user?.role, showError]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleRespond = async (requestId) => {
    try {
      await requestAPI.addDonorResponse({ requestId, status: 'interested' });
      success('Response added!');
      fetchRequests();
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to respond');
    }
  };

  if (loading) return <div className="page"><p>Loading...</p></div>;

  return (
    <div className="main-content">
      <div className="page-header" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px'}}>
        <div>
          <div className="page-title">{user?.role === 'donor' ? 'Blood Requests' : 'My Requests'}</div>
          <div className="page-subtitle">View and respond to plasma donation requests</div>
        </div>
        <button 
          className="btn btn-outline" 
          onClick={fetchRequests} 
          style={{display: 'flex', alignItems: 'center', gap: '6px'}}
        >
          🔄 Reload
        </button>
      </div>

      <div style={{display: 'flex', flexDirection: 'column', gap: '16px'}}>
        {requests.map(request => (
          <div key={request._id} className={`card request-card ${request.urgencyLevel === 'critical' ? 'emergency' : ''}`}>
            {(() => {
              const hasResponded = request.responses?.some(r => (r.donorId?._id || r.donorId)?.toString() === user?._id);
              return (
                <>
            <div className="request-header">
              <div className="request-info">
                <h3>🩸 {request.bloodType} Blood — {request.unitsRequired} Units</h3>
                <p>{request.hospitalName}</p>
              </div>
              <span className={`status-badge urgency-${request.urgencyLevel}`}>
                {request.urgencyLevel.toUpperCase()}
              </span>
            </div>

            <div className="request-badges">
              <span className="status-badge" style={{background: 'rgba(79,156,249,0.15)', color: 'var(--accent-blue)', border: '1px solid rgba(79,156,249,0.3)'}}>
                Status: {request.status}
              </span>
              <span className="meta-item">📍 {request.city}</span>
              <span className="meta-item" style={{marginLeft: 'auto'}}>⏰ {new Date(request.requiredDate).toLocaleDateString()}</span>
            </div>

            <div className="request-meta">
              <div className="meta-item">🏥 <strong>Hospital:</strong> {request.hospitalName}</div>
              <div className="meta-item">📝 <strong>Reason:</strong> {request.reason}</div>
              <div className="meta-item">👥 <strong>Responses:</strong> {request.responses?.length || 0}</div>
            </div>

            {user?.role === 'patient' && request.responses?.length > 0 && !request.selectedDonor && (
              <div style={{marginTop: '16px', padding: '18px', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)'}}>
                <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap'}}>
                  <div>
                    <div className="section-label">Responses</div>
                    <p style={{color: 'var(--text-muted)', marginTop: '8px'}}>Accept one donor to enable chat and coordination.</p>
                  </div>
                </div>
                <div style={{display: 'grid', gap: '12px', marginTop: '16px'}}>
                  {request.responses.map(response => (
                    <div key={response.donorId._id} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '14px', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)'}}>
                      <div>
                        <p style={{margin: 0, fontWeight: 700}}>{response.donorId.fullName}</p>
                        <p style={{margin: '4px 0 0', color: 'var(--text-secondary)'}}>Phone: {response.donorId.phone}</p>
                      </div>
                      <button
                        className="btn btn-success btn-sm"
                        onClick={() => handleSelectDonor(request._id, response.donorId._id)}
                      >
                        Accept Donor
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {request.selectedDonor && (
              <div style={{marginTop: '16px', padding: '18px', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)'}}>
                <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap'}}>
                  <div>
                    <p style={{margin: 0, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.08em', fontSize: '0.75rem'}}>Matched Donor</p>
                    <h4 style={{margin: '6px 0 0'}}>{request.selectedDonor.fullName}</h4>
                    <p style={{margin: '6px 0 0', color: 'var(--text-secondary)'}}>Phone: {request.selectedDonor.phone}</p>
                  </div>
                  <div style={{display: 'flex', gap: '10px', flexWrap: 'wrap'}}>
                    <button className="btn btn-primary btn-sm" onClick={() => handleOpenChat(request.selectedDonor._id)}>
                      💬 Chat
                    </button>
                    <a
                      className="btn btn-outline btn-sm"
                      href={`https://wa.me/91${request.selectedDonor.phone}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      WhatsApp
                    </a>
                    {user?.role === 'patient' && request.status !== 'completed' && (
                      <button 
                        className="btn btn-success btn-sm"
                        onClick={async () => {
                          try {
                            await requestAPI.updateRequest(request._id, { status: 'completed' });
                            success('Marked as donated and completed!');
                            fetchRequests();
                          } catch (err) {
                            showError('Failed to complete request');
                          }
                        }}
                      >
                        ✅ Mark as Donated
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {expandedId === request._id && (
              <div style={{marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border)'}}>
                <p style={{fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '6px'}}>
                  <strong>📍 Address:</strong> {request.hospitalAddress}
                </p>
                <p style={{fontSize: '0.9rem', color: 'var(--text-secondary)'}}>
                  <strong>📅 Required Date:</strong> {new Date(request.requiredDate).toLocaleDateString()}
                </p>
              </div>
            )}

            <div className="request-actions">
              <button 
                className="btn btn-outline btn-sm" 
                onClick={() => setExpandedId(expandedId === request._id ? null : request._id)}
              >
                {expandedId === request._id ? '▲ Collapse' : '▼ Details'}
              </button>
              
              {user?.role === 'donor' && request.status !== 'completed' && request.selectedDonor?._id !== user._id && !hasResponded && (
                <button 
                  className="btn btn-success" 
                  onClick={() => handleRespond(request._id)}
                >
                  ✅ I Can Help
                </button>
              )}

              {user?.role === 'donor' && hasResponded && request.selectedDonor?._id !== user._id && (
                <button className="btn btn-outline btn-sm" disabled style={{cursor: 'default', opacity: 0.8}}>
                  ✓ Responded
                </button>
              )}

              {user?.role === 'donor' && (
                <button className="btn btn-primary btn-sm" onClick={() => handleOpenChat(request.patientId?._id || request.patientId)}>
                  💬 Start Chat
                </button>
              )}
            </div>
               </>
              );
            })()}
          </div>
        ))}
      </div>

      {requests.length === 0 && (
        <div className="empty-state" style={{textAlign: 'center', padding: '48px', background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)'}}>
          <div className="icon" style={{fontSize: '48px', marginBottom: '12px'}}>📭</div>
          <p>No requests at the moment.</p>
        </div>
      )}
    </div>
  );
};

export default RequestsPage;
