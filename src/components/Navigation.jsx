import { useAuth } from '../contexts/AuthContext';
import './Navigation.css';

const Navigation = ({ activeModule, setActiveModule }) => {
  const { currentUser, logout } = useAuth();

  const handleNavClick = async (module) => {
    if (module === 'logout') {
      await logout();
      setActiveModule('login');
      return;
    }

    if (!currentUser && module !== 'login' && module !== 'tracking') {
      setActiveModule('login');
      return;
    }

    setActiveModule(module);
  };

  return (
    <nav>
      <div className="container">
        <ul className="nav-links">
          <li 
            className={activeModule === 'booking' ? 'active' : ''}
            onClick={() => handleNavClick('booking')}
          >
            <i className="fas fa-bus"></i>
            <span>Book</span>
          </li>
          <li 
            className={activeModule === 'tracking' ? 'active' : ''}
            onClick={() => handleNavClick('tracking')}
          >
            <i className="fas fa-map-marker-alt"></i>
            <span>Track</span>
          </li>
          <li 
            className={activeModule === 'topup' ? 'active' : ''}
            onClick={() => handleNavClick('topup')}
          >
            <i className="fas fa-wallet"></i>
            <span>Credits</span>
          </li>
          <li 
            className={activeModule === 'analytics' ? 'active' : ''}
            onClick={() => handleNavClick('analytics')}
          >
            <i className="fas fa-chart-line"></i>
            <span>Stats</span>
          </li>
          <li 
            className={activeModule === 'login' ? 'active' : ''}
            onClick={() => handleNavClick(currentUser ? 'logout' : 'login')}
          >
            <i className={`fas fa-${currentUser ? 'sign-out-alt' : 'sign-in-alt'}`}></i>
            <span>{currentUser ? 'Logout' : 'Login'}</span>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navigation;
