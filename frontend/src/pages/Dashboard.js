import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { matchAPI } from '../services/api';
import { useToast } from '../hooks/useToast';

const Dashboard = () => {
  const { user } = useAuth();
  const { error: showError } = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await matchAPI.getMatchStats();
        setStats(data.stats);
      } catch (err) {
        showError('Failed to fetch stats');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [showError]);

  if (loading) return <div className="page"><p>Loading...</p></div>;

  return (
    <div className="main-content">
      <div className="page-header">
        <div className="page-title">Welcome, {user?.fullName}!</div>
        <div className="page-subtitle">
          {user?.role === 'donor' ? '🩸 Plasma Donor' : '🏥 Hospital Patient'}
        </div>
      </div>

      {stats && (
        <div className="stats-grid">
          <div className="card stat-card">
            <div className="stat-label">Total Requests</div>
            <div className="stat-value">{stats.totalRequests}</div>
            <div className="stat-sub">Platform wide</div>
          </div>
          <div className="card stat-card">
            <div className="stat-label">Completed</div>
            <div className="stat-value" style={{color: 'var(--accent-teal)'}}>{stats.completedRequests}</div>
            <div className="stat-sub">Success rate: {((stats.completedRequests / stats.totalRequests) * 100 || 0).toFixed(1)}%</div>
          </div>
          <div className="card stat-card">
            <div className="stat-label">Active Donors</div>
            <div className="stat-value" style={{color: 'var(--plasma-rose)'}}>{stats.totalDonors}</div>
            <div className="stat-sub">Ready to help</div>
          </div>
          <div className="card stat-card">
            <div className="stat-label">Patients</div>
            <div className="stat-value" style={{color: 'var(--accent-amber)'}}>{stats.totalPatients}</div>
            <div className="stat-sub">Seeking blood</div>
          </div>
        </div>
      )}

      <div className="section-header" style={{marginTop: '32px'}}>
        <div>
          <div className="section-label">Quick Actions</div>
          <h2>What would you like to do?</h2>
        </div>
      </div>

      <div className="quick-actions">
        {user?.role === 'donor' && (
          <a href="/requests" className="btn btn-primary">
            🩸 View Available Requests
          </a>
        )}
        {user?.role === 'patient' && (
          <>
            <a href="/create-request" className="btn btn-primary">
              📋 Create New Request
            </a>
            <a href="/donors" className="btn btn-outline">
              🔍 Find Donors
            </a>
          </>
        )}
        <a href="/chat" className="btn btn-outline">
          💬 My Chats
        </a>
      </div>
    </div>
  );
};

export default Dashboard;
