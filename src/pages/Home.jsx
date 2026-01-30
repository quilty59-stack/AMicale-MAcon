import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { FaCalendarAlt, FaBoxes, FaBullhorn, FaCog } from 'react-icons/fa';

export default function Home() {
  const { user, userData, isAdmin } = useAuth();

  if (!user) {
    return (
      <div className="container">
        <div className="card text-center" style={{ marginTop: '40px', padding: '60px 20px' }}>
          <h1 style={{ fontSize: '48px', marginBottom: '20px' }}>🚒</h1>
          <h2 style={{ color: 'var(--primary-color)', marginBottom: '20px' }}>
            Amicale des Sapeurs-Pompiers de Mâcon
          </h2>
          <p style={{ fontSize: '18px', color: 'var(--text-light)', marginBottom: '40px' }}>
            Bienvenue sur l'application de gestion de notre amicale
          </p>
          <div className="flex-center gap-20">
            <Link to="/login" className="btn btn-primary">
              Se connecter
            </Link>
            <Link to="/signup" className="btn btn-outline">
              Créer un compte
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="card" style={{ marginTop: '20px', textAlign: 'center' }}>
        <h1 style={{ color: 'var(--primary-color)', marginBottom: '10px' }}>
          Bienvenue, {userData?.displayName} !
        </h1>
        <p style={{ color: 'var(--text-light)', fontSize: '16px' }}>
          Vous êtes connecté en tant que{' '}
          <span 
            className={`badge ${
              userData?.role === 'admin' ? 'badge-error' : 
              userData?.role === 'bureau' ? 'badge-warning' : 
              'badge-info'
            }`}
          >
            {userData?.role === 'admin' ? 'Administrateur' : 
             userData?.role === 'bureau' ? 'Membre du Bureau' : 
             'Membre'}
          </span>
        </p>
      </div>

      <div className="grid grid-2" style={{ marginTop: '30px' }}>
        <Link to="/events" className="card" style={{ textDecoration: 'none', transition: 'transform 0.3s', cursor: 'pointer' }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
          <div className="flex gap-20">
            <div style={{ fontSize: '48px', color: 'var(--primary-color)' }}>
              <FaCalendarAlt />
            </div>
            <div>
              <h3 style={{ color: 'var(--text-dark)', marginBottom: '10px' }}>Événements</h3>
              <p style={{ color: 'var(--text-light)' }}>
                Consultez et gérez les événements de l'amicale
              </p>
            </div>
          </div>
        </Link>

        <Link to="/materials" className="card" style={{ textDecoration: 'none', transition: 'transform 0.3s', cursor: 'pointer' }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
          <div className="flex gap-20">
            <div style={{ fontSize: '48px', color: 'var(--secondary-color)' }}>
              <FaBoxes />
            </div>
            <div>
              <h3 style={{ color: 'var(--text-dark)', marginBottom: '10px' }}>Matériel</h3>
              <p style={{ color: 'var(--text-light)' }}>
                Réservez et gérez le matériel disponible
              </p>
            </div>
          </div>
        </Link>

        <Link to="/communication" className="card" style={{ textDecoration: 'none', transition: 'transform 0.3s', cursor: 'pointer' }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
          <div className="flex gap-20">
            <div style={{ fontSize: '48px', color: 'var(--warning)' }}>
              <FaBullhorn />
            </div>
            <div>
              <h3 style={{ color: 'var(--text-dark)', marginBottom: '10px' }}>Communication</h3>
              <p style={{ color: 'var(--text-light)' }}>
                Actualités et communications de l'amicale
              </p>
            </div>
          </div>
        </Link>

        {isAdmin && (
          <Link to="/admin" className="card" style={{ textDecoration: 'none', transition: 'transform 0.3s', cursor: 'pointer' }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
            <div className="flex gap-20">
              <div style={{ fontSize: '48px', color: 'var(--error)' }}>
                <FaCog />
              </div>
              <div>
                <h3 style={{ color: 'var(--text-dark)', marginBottom: '10px' }}>Administration</h3>
                <p style={{ color: 'var(--text-light)' }}>
                  Gérez l'application et les utilisateurs
                </p>
              </div>
            </div>
          </Link>
        )}
      </div>

      <div className="card" style={{ marginTop: '30px' }}>
        <h3 style={{ marginBottom: '15px', color: 'var(--text-dark)' }}>
          📊 Statistiques rapides
        </h3>
        <div className="grid grid-3">
          <div style={{ textAlign: 'center', padding: '20px', backgroundColor: 'var(--bg-light)', borderRadius: '8px' }}>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: 'var(--primary-color)' }}>
              0
            </div>
            <div style={{ color: 'var(--text-light)', fontSize: '14px' }}>
              Événements à venir
            </div>
          </div>
          <div style={{ textAlign: 'center', padding: '20px', backgroundColor: 'var(--bg-light)', borderRadius: '8px' }}>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: 'var(--secondary-color)' }}>
              0
            </div>
            <div style={{ color: 'var(--text-light)', fontSize: '14px' }}>
              Matériels disponibles
            </div>
          </div>
          <div style={{ textAlign: 'center', padding: '20px', backgroundColor: 'var(--bg-light)', borderRadius: '8px' }}>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: 'var(--warning)' }}>
              0
            </div>
            <div style={{ color: 'var(--text-light)', fontSize: '14px' }}>
              Réservations actives
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
