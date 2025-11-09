import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import './LoginRegister.css';

const LoginRegister = ({ setActiveModule }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [alert, setAlert] = useState({ message: '', type: '' });
  const { login, register } = useAuth();

  const showAlert = (message, type) => {
    setAlert({ message, type });
    setTimeout(() => setAlert({ message: '', type: '' }), 5000);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      showAlert('Please enter both email and password', 'error');
      return;
    }

    try {
      await login(email, password);
      showAlert('Login successful!', 'success');
      setTimeout(() => setActiveModule('booking'), 1000);
    } catch (error) {
      showAlert(error.message || 'Invalid email or password', 'error');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    
    if (!name || !email || !password || !confirmPassword) {
      showAlert('Please fill in all fields', 'error');
      return;
    }

    if (password !== confirmPassword) {
      showAlert('Passwords do not match', 'error');
      return;
    }

    if (password.length < 6) {
      showAlert('Password should be at least 6 characters', 'error');
      return;
    }

    try {
      await register(email, password, name);
      showAlert('Registration successful! You have received 400 credits.', 'success');
      setTimeout(() => {
        setIsRegistering(false);
        setName('');
        setEmail('');
        setPassword('');
        setConfirmPassword('');
      }, 2000);
    } catch (error) {
      showAlert(error.message || 'Registration failed', 'error');
    }
  };

  return (
    <div className="module active">
      <h2 className="module-title">
        {isRegistering ? 'Register for VIT Shuttle' : 'Login to VIT Shuttle'}
      </h2>
      
      {alert.message && (
        <div className={`alert alert-${alert.type}`}>{alert.message}</div>
      )}

      {!isRegistering ? (
        <div className="login-form">
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                className="form-control"
                placeholder="Enter your VIT email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                className="form-control"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-block">
              Login
            </button>
            <div className="auth-links">
              <p>
                Don't have an account?{' '}
                <a href="#" onClick={(e) => { e.preventDefault(); setIsRegistering(true); }}>
                  Register here
                </a>
              </p>
            </div>
          </form>
        </div>
      ) : (
        <div className="login-form">
          <form onSubmit={handleRegister}>
            <div className="form-group">
              <label htmlFor="regName">Full Name</label>
              <input
                type="text"
                id="regName"
                className="form-control"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="regEmail">Email</label>
              <input
                type="email"
                id="regEmail"
                className="form-control"
                placeholder="Enter your VIT email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="regPassword">Password</label>
              <input
                type="password"
                id="regPassword"
                className="form-control"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="regConfirmPassword">Confirm Password</label>
              <input
                type="password"
                id="regConfirmPassword"
                className="form-control"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-block">
              Register
            </button>
            <div className="auth-links">
              <p>
                Already have an account?{' '}
                <a href="#" onClick={(e) => { e.preventDefault(); setIsRegistering(false); }}>
                  Login here
                </a>
              </p>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default LoginRegister;
