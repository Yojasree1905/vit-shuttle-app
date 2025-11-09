import { useAuth } from '../contexts/AuthContext';
import './Header.css';

const Header = ({ setActiveModule }) => {
  const { currentUser, userProfile } = useAuth();

  const getInitial = () => {
    if (userProfile?.name) {
      return userProfile.name.charAt(0).toUpperCase();
    }
    if (currentUser?.email) {
      return currentUser.email.charAt(0).toUpperCase();
    }
    return 'U';
  };

  const getDisplayName = () => {
    if (userProfile?.name) {
      return userProfile.name;
    }
    if (currentUser?.email) {
      return currentUser.email.split('@')[0];
    }
    return 'Guest';
  };

  const handleProfileClick = () => {
    if (currentUser && setActiveModule) {
      setActiveModule('profile');
    }
  };

  return (
    <header>
      <div className="container">
        <div className="header-content">
          <div className="logo">
            <i className="fas fa-bus-alt"></i>
            <h1>VIT Shuttle Tracker</h1>
          </div>
          <div className="user-info" onClick={handleProfileClick} style={{ cursor: currentUser ? 'pointer' : 'default' }}>
            <div className="user-avatar">{getInitial()}</div>
            <span>{getDisplayName()}</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
