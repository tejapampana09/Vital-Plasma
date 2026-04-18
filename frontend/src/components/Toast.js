import React, { useEffect } from 'react';

const Toast = ({ toasts, removeToast }) => {
  useEffect(() => {
    toasts.forEach(toast => {
      const timer = setTimeout(() => {
        removeToast(toast.id);
      }, 3500);
      return () => clearTimeout(timer);
    });
  }, [toasts, removeToast]);

  const getIcon = (type) => {
    switch(type) {
      case 'success': return '✅';
      case 'error': return '❌';
      case 'warning': return '⚠️';
      case 'info': return 'ℹ️';
      default: return '📢';
    }
  };

  const getStyles = (type) => {
    const base = {
      background: 'rgba(20,17,40,.95)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-md)',
      padding: '12px 16px',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      fontSize: '0.9rem',
      backdropFilter: 'blur(20px)',
      boxShadow: '0 8px 32px rgba(0,0,0,.5)',
      animation: 'toastIn 0.35s ease-out forwards'
    };
    
    switch(type) {
      case 'success':
        return { ...base, borderLeftColor: 'var(--accent-teal)', borderLeft: '4px solid var(--accent-teal)' };
      case 'error':
        return { ...base, borderLeftColor: 'var(--plasma-red)', borderLeft: '4px solid var(--plasma-red)' };
      case 'warning':
        return { ...base, borderLeftColor: 'var(--accent-amber)', borderLeft: '4px solid var(--accent-amber)' };
      case 'info':
        return { ...base, borderLeftColor: 'var(--accent-blue)', borderLeft: '4px solid var(--accent-blue)' };
      default:
        return base;
    }
  };

  return (
    <div style={{
      position: 'fixed',
      bottom: '28px',
      right: '28px',
      zIndex: 9999,
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      pointerEvents: 'none'
    }}>
      {toasts.map(toast => (
        <div 
          key={toast.id} 
          style={{...getStyles(toast.type), pointerEvents: 'all', maxWidth: '340px'}}
        >
          <span style={{fontSize: '1.3rem'}}>{getIcon(toast.type)}</span>
          <span style={{flex: 1}}>{toast.message}</span>\n          <button 
            onClick={() => removeToast(toast.id)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              fontSize: '1.2rem',
              padding: '0 4px',
              transition: 'color 0.2s'
            }}
            onMouseEnter={(e) => e.target.style.color = 'var(--text-primary)'}
            onMouseLeave={(e) => e.target.style.color = 'var(--text-secondary)'}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
};

export default Toast;
