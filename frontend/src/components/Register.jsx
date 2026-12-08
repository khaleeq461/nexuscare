import React, { useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';

export default function Register({ onRegister }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('resident');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Simulate a tiny delay for the smooth loading animation
      await new Promise(r => setTimeout(r, 800));
      
      const res = await api.post('/auth/register', { username, email, password, role });      
      // Auto-login logic (if your backend returns the user object)
      if(onRegister) onRegister(res.data.user);
      
      nav('/visitors');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      {/* Background Shapes */}
      <div style={styles.shapeOne}></div>
      <div style={styles.shapeTwo}></div>

      <div style={styles.card}>
        <div style={styles.header}>
          <h2 style={styles.title}>Create Account</h2>
          <p style={styles.subtitle}>Join NexusCare to manage your visitors</p>
        </div>

        <form onSubmit={submit} style={styles.form}>
          {error && <div style={styles.errorBanner}>{error}</div>}

          <div style={styles.inputGroup}>
            <div style={styles.inputGroup}>
            <label style={styles.label}>I am a...</label>
            <select 
              style={styles.input} 
              value={role} 
              onChange={e => setRole(e.target.value)}
            >
              <option value="resident">Resident</option>
              <option value="security">Security Staff</option>
              <option value="admin">Administrator</option>
            </select>
          </div>
            <label style={styles.label}>Username</label>
            <input 
              style={styles.input} 
              placeholder="johndoe" 
              value={username} 
              onChange={e => setUsername(e.target.value)}
              required
            />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Email Address</label>
            <input 
              style={styles.input} 
              placeholder="john@nexuscare.com" 
              type="email"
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
            {isLoading ? <span style={styles.spinner}></span> : "Get Started"}
          </button>
        </form>

        <p style={styles.footerText}>
          Already have an account? <span style={styles.link} onClick={() => nav('/login')}>Sign In</span>
        </p>
      </div>

      {/* Styles for Animations */}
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

// --- SHARED STYLES (Matches Login.jsx) ---
const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
    position: 'relative',
    overflow: 'hidden',
    fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  },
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
  card: {
    background: 'rgba(255, 255, 255, 0.85)',
    backdropFilter: 'blur(10px)',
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