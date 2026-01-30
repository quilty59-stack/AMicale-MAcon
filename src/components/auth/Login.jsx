import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import { FaEnvelope, FaLock, FaSignInAlt } from 'react-icons/fa';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error('Veuillez remplir tous les champs');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      toast.success('Connexion réussie !');
      navigate('/');
    } catch (error) {
      console.error('Erreur de connexion:', error);
      if (error.code === 'auth/user-not-found') {
        toast.error('Aucun compte trouvé avec cet email');
      } else if (error.code === 'auth/wrong-password') {
        toast.error('Mot de passe incorrect');
      } else if (error.code === 'auth/invalid-email') {
        toast.error('Email invalide');
      } else {
        toast.error('Erreur de connexion. Veuillez réessayer.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-center" style={{ minHeight: '80vh' }}>
      <div className="card" style={{ maxWidth: '400px', width: '100%' }}>
        <div className="text-center mb-20">
          <h1 style={{ color: 'var(--primary-color)', marginBottom: '10px' }}>
            🚒 Connexion
          </h1>
          <p style={{ color: 'var(--text-light)' }}>
            Amicale des Sapeurs-Pompiers de Mâcon
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">
              <FaEnvelope style={{ marginRight: '8px' }} />
              Email
            </label>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre.email@exemple.com"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <FaLock style={{ marginRight: '8px' }} />
              Mot de passe
            </label>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              disabled={loading}
            />
          </div>

          <div className="flex-between mb-20">
            <Link to="/reset-password" style={{ color: 'var(--primary-color)', fontSize: '14px' }}>
              Mot de passe oublié ?
            </Link>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading ? (
              <span>Connexion en cours...</span>
            ) : (
              <>
                <FaSignInAlt />
                <span>Se connecter</span>
              </>
            )}
          </button>
        </form>

        <div className="text-center mt-20">
          <p style={{ color: 'var(--text-light)', fontSize: '14px' }}>
            Pas encore de compte ?{' '}
            <Link to="/signup" style={{ color: 'var(--primary-color)', fontWeight: 'bold' }}>
              S'inscrire
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
