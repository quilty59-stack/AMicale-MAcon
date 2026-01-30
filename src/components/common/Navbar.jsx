import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import { 
  FaHome, 
  FaCalendarAlt, 
  FaBoxes, 
  FaBullhorn, 
  FaCog, 
  FaSignOutAlt,
  FaSignInAlt 
} from 'react-icons/fa';

export default function Navbar() {
  const { user, userData, logout, isAdmin, isBureau } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Déconnexion réussie');
      navigate('/login');
    } catch (error) {
      toast.error('Erreur lors de la déconnexion');
    }
  };

  return (
    <nav className="navbar">
      <div className="nav-content">
        <Link to="/" className="nav-logo">
          <span>🚒</span>
          <span>Amicale SP Mâcon</span>
        </Link>

        {user && (
          <ul className="nav-links">
            <li>
              <Link to="/" className="nav-link">
                <FaHome />
                <span>Accueil</span>
              </Link>
            </li>
            <li>
              <Link to="/events" className="nav-link">
                <FaCalendarAlt />
                <span>Événements</span>
              </Link>
            </li>
            <li>
              <Link to="/materials" className="nav-link">
                <FaBoxes />
                <span>Matériel</span>
              </Link>
            </li>
            <li>
              <Link to="/communication" className="nav-link">
                <FaBullhorn />
                <span>Communication</span>
              </Link>
            </li>
            {isAdmin && (
              <li>
                <Link to="/admin" className="nav-link">
                  <FaCog />
                  <span>Admin</span>
                </Link>
              </li>
            )}
            <li>
              <div className="nav-link" style={{ flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
                <span style={{ fontSize: '12px', fontWeight: 'bold' }}>
                  {userData?.displayName}
                </span>
                <span 
                  className={`badge ${
                    userData?.role === 'admin' ? 'badge-error' : 
                    userData?.role === 'bureau' ? 'badge-warning' : 
                    'badge-info'
                  }`}
                  style={{ fontSize: '10px' }}
                >
                  {userData?.role === 'admin' ? 'Admin' : 
                   userData?.role === 'bureau' ? 'Bureau' : 
                   'Membre'}
                </span>
              </div>
            </li>
            <li>
              <button onClick={handleLogout} className="nav-link" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <FaSignOutAlt />
                <span>Déconnexion</span>
              </button>
            </li>
          </ul>
        )}

        {!user && (
          <ul className="nav-links">
            <li>
              <Link to="/login" className="nav-link">
                <FaSignInAlt />
                <span>Connexion</span>
              </Link>
            </li>
          </ul>
        )}
      </div>
    </nav>
  );
}
