import React, { useState } from 'react';
import { signInWithEmailAndPassword } from '@firebase/auth';
import { auth } from '../../lib/firebase';
import { Lock, Mail, AlertCircle, Loader2, X, ShieldCheck } from 'lucide-react';

export default function AuthModal({ isOpen, onClose, onAuthSuccess = () => {} }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (!auth) throw new Error('Firebase Auth is not initialized. Please verify your .env file.');
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setLoading(false);
      onAuthSuccess();
      onClose();
    } catch (err) {
      console.error('Firebase Auth sign-in failed:', err);
      let userFriendly = err.message;
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        userFriendly = 'Invalid email or password. Please verify the credentials configured in your Firebase Console.';
      } else if (err.code === 'auth/too-many-requests') {
        userFriendly = 'Access temporarily disabled due to many failed attempts. Try again later.';
      } else if (err.code === 'auth/operation-not-allowed') {
        userFriendly = 'Email/Password provider is not enabled in Firebase Console -> Authentication -> Sign-in method.';
      }
      setError(userFriendly);
      setLoading(false);
    }
  };

  return (
    <>
      <div
        className="mobile-nav-backdrop"
        style={{ display: 'block' }}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '90%',
          maxWidth: 420,
          backgroundColor: 'var(--bg-card-elevated)',
          border: '1px solid var(--border-standard)',
          borderRadius: 14,
          padding: 24,
          zIndex: 110,
          boxShadow: 'var(--shadow-dropdown)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="metric-icon-box green" style={{ width: 32, height: 32 }}>
              <ShieldCheck size={18} />
            </div>
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
                Firebase Authentication
              </h2>
              <span style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                Authenticate to access protected RTDB rules
              </span>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            style={{ width: 28, height: 28, border: 'none' }}
            onClick={onClose}
            aria-label="Close authentication modal"
          >
            <X size={16} />
          </button>
        </div>

        {error && (
          <div style={{
            backgroundColor: 'var(--critical-red-bg)',
            border: '1px solid var(--critical-red-border)',
            borderRadius: 8,
            padding: '10px 12px',
            marginBottom: 14,
            display: 'flex',
            alignItems: 'flex-start',
            gap: 8,
            fontSize: 12,
            color: 'var(--critical-red)'
          }}>
            <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 4 }}>
              Firebase Auth Email
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={15} color="var(--text-muted)" style={{ position: 'absolute', left: 10, top: 11 }} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@example.com"
                style={{
                  width: '100%',
                  padding: '9px 12px 9px 34px',
                  backgroundColor: 'var(--bg-primary)',
                  border: '1px solid var(--border-standard)',
                  borderRadius: 8,
                  color: 'var(--text-primary)',
                  fontSize: 13
                }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 4 }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={15} color="var(--text-muted)" style={{ position: 'absolute', left: 10, top: 11 }} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                style={{
                  width: '100%',
                  padding: '9px 12px 9px 34px',
                  backgroundColor: 'var(--bg-primary)',
                  border: '1px solid var(--border-standard)',
                  borderRadius: 8,
                  color: 'var(--text-primary)',
                  fontSize: 13
                }}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', padding: '10px 16px', marginTop: 4 }}
          >
            {loading ? (
              <>
                <Loader2 size={16} className="spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <span>Sign In to Firebase</span>
            )}
          </button>
        </form>

        <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 14, textAlign: 'center', lineHeight: 1.4 }}>
          Credentials are authenticated directly against Google Firebase Web SDK. They are not stored on any intermediary server.
        </p>
      </div>
    </>
  );
}
