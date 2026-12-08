import React, { useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false); // New loading state
  const [error, setError] = useState(''); // New error state for cleaner UI
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      // Simulate a tiny delay so the user sees the nice loading animation
      await new Promise(r => setTimeout(r, 800)); 
      
      const res = await api.post('/auth/login', { email, password });
      onLogin(res.data.user);
      nav('/visitors');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      {/* Background Shapes for visual interest */}
      <div style={styles.shapeOne}></div>
      <div style={styles.shapeTwo}></div>

      <div style={styles.loginCard}>
        <div style={styles.header}>
          <h2 style={styles.title}>Welcome Back</h2>
          <p style={styles.subtitle}>Enter your credentials to access NexusCare</p>
        </div>

        <form onSubmit={submit} style={styles.form}>
          {error && <div style={styles.errorBanner}>{error}</div>}

          <div style={styles.inputGroup}>
            <label style={styles.label}>Email Address</label>
            <input 
              style={styles.input} 
              placeholder="admin@nexuscare.com" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Password</label>
            <input 
              style={styles.input} 
              placeholder="••••••••" 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required
            />
          </div>

          <button 
            type="submit" 
            style={{...styles.button, opacity: isLoading ? 0.7 : 1}}
            disabled={isLoading}
            onMouseOver={(e) => !isLoading && (e.target.style.transform = 'translateY(-2px)')}
            onMouseOut={(e) => !isLoading && (e.target.style.transform = 'translateY(0)')}
          >
            {isLoading ? (
              <span style={styles.spinner}></span>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        <p style={styles.footerText}>
          Don't have an account? <span style={styles.link} onClick={() => nav('/register')}>Register here</span>
        </p>
      </div>

      {/* CSS Keyframes for Animations */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes float {
          0% { transform: translate(0px, 0px); }
          50% { transform: translate(10px, 20px); }
          100% { transform: translate(0px, 0px); }
        }
        input:focus {
          border-color: #6366f1 !important;
          box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.2) !important;
          outline: none;
        }
      `}</style>
    </div>
  );
}

// --- STYLES OBJECT ---
const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', // Subtle grey-blue gradient
    position: 'relative',
    overflow: 'hidden',
    fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  },
  // Decorative background blobs
  shapeOne: {
    position: 'absolute',
    top: '-10%',
    left: '-10%',
    width: '500px',
    height: '500px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    borderRadius: '50%',
    filter: 'blur(80px)',
    opacity: 0.6,
    animation: 'float 10s infinite ease-in-out',
  },
  shapeTwo: {
    position: 'absolute',
    bottom: '-10%',
    right: '-5%',
    width: '400px',
    height: '400px',
    background: 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)',
    borderRadius: '50%',
    filter: 'blur(80px)',
    opacity: 0.5,
    animation: 'float 12s infinite ease-in-out reverse',
  },
  loginCard: {
    background: 'rgba(255, 255, 255, 0.85)',
    backdropFilter: 'blur(10px)', // Glassmorphism effect
    borderRadius: '20px',
    boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
    padding: '40px',
    width: '100%',
    maxWidth: '400px',
    zIndex: 10,
    border: '1px solid rgba(255, 255, 255, 0.18)',
    animation: 'fadeIn 0.8s ease-out',
  },
  header: {
    textAlign: 'center',
    marginBottom: '30px',
  },
  title: {
    margin: 0,
    color: '#1e293b',
    fontSize: '28px',
    fontWeight: '700',
  },
  subtitle: {
    margin: '10px 0 0',
    color: '#64748b',
    fontSize: '14px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  input: {
    padding: '12px 16px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '16px',
    transition: 'all 0.3s ease',
    background: '#f8fafc',
    color: '#334155',
  },
  button: {
    marginTop: '10px',
    padding: '14px',
    background: 'linear-gradient(to right, #6366f1, #4f46e5)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'transform 0.2s, opacity 0.2s',
    boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.2)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorBanner: {
    background: '#fee2e2',
    color: '#dc2626',
    padding: '10px',
    borderRadius: '6px',
    fontSize: '14px',
    textAlign: 'center',
    border: '1px solid #fecaca',
  },
  footerText: {
    textAlign: 'center',
    marginTop: '20px',
    fontSize: '14px',
    color: '#64748b',
  },
  link: {
    color: '#4f46e5',
    fontWeight: '600',
    cursor: 'pointer',
    textDecoration: 'none',
  },
  spinner: {
    width: '20px',
    height: '20px',
    border: '3px solid rgba(255,255,255,0.3)',
    borderRadius: '50%',
    borderTopColor: '#fff',
    animation: 'spin 1s ease-in-out infinite',
  }
};