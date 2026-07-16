import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  IconBook,
  IconDashboard,
  IconTimetable,
  IconFaculty,
  IconBell,
  IconShield,
  IconEye,
  IconEyeOff,
  IconErrorCircle,
} from '../components/Icons';
import './Login.css';

export default function Login() {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password.trim()) {
      setError('Please fill in all fields');
      return;
    }
    setLoading(true);
    try {
      await login(username.trim(), password.trim());
      const redirectTo = location.state?.from || '/dashboard';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="bg-gradient bg-gradient-1" />
      <div className="bg-gradient bg-gradient-2" />

      <div className="login-wrapper">
        <div className="login-left">
          <div className="brand">
            <div className="brand-mark"><IconBook size={24} /></div>
            <div>
              <h1>
                Faculty<span>Hub</span>
              </h1>
              <p>Enterprise Faculty Management System</p>
            </div>
          </div>
          <div className="features">
            <div className="feature-item">
              <div className="icon"><IconDashboard /></div>
              <span>Real-time Dashboard &amp; Analytics</span>
            </div>
            <div className="feature-item">
              <div className="icon"><IconTimetable /></div>
              <span>Smart Timetable Management</span>
            </div>
            <div className="feature-item">
              <div className="icon"><IconFaculty /></div>
              <span>Automated Substitute Allocation</span>
            </div>
            <div className="feature-item">
              <div className="icon"><IconBell /></div>
              <span>Real-time Notifications</span>
            </div>
            <div className="feature-item">
              <div className="icon"><IconShield /></div>
              <span>Role-Based Access Control</span>
            </div>
          </div>
        </div>

        <div className="login-right">
          <h2>Welcome Back</h2>
          <p className="subtitle">Sign in to access your dashboard</p>

          {error && (
            <div className="alert error">
              <IconErrorCircle />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <div className="input-wrapper">
                <input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoFocus
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="input-wrapper">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="toggle-password"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <IconEyeOff size={17} /> : <IconEye size={17} />}
                </button>
              </div>
            </div>

            <div className="form-options">
              <label>
                <input type="checkbox" defaultChecked /> Remember me
              </label>
              <a href="#!" onClick={(e) => e.preventDefault()}>
                Forgot password?
              </a>
            </div>

            <button type="submit" className="btn-login" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>

            <div className="register-link">
              Don't have an account? <Link to="/register">Register here</Link>
            </div>
          </form>

          <div className="login-footer">
            <div>Demo Credentials:</div>
            <div className="demo-credentials">
              <span>Admin: admin / admin123</span>
              <span>Faculty: faculty / faculty123</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
