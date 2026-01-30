import { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, deleteDoc, doc, orderBy, query } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FaBullhorn, FaPlus, FaTrash, FaEdit } from 'react-icons/fa';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function Communication() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const { userData, isBureau } = useAuth();
  
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    isPinned: false
  });

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const postsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setPosts(postsData);
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title || !formData.content) {
      toast.error('Veuillez remplir tous les champs');
      return;
    }

    try {
      await addDoc(collection(db, 'posts'), {
        ...formData,
        authorId: userData.uid,
        authorName: userData.displayName,
        createdAt: new Date()
      });
      
      toast.success('Publication créée avec succès');
      setShowModal(false);
      setFormData({ title: '', content: '', isPinned: false });
      loadPosts();
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors de la publication');
    }
  };

  const handleDelete = async (postId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette publication ?')) {
      return;
    }

    try {
      await deleteDoc(doc(db, 'posts', postId));
      toast.success('Publication supprimée');
      loadPosts();
    } catch (error) {
      console.error('Erreur:', error);
      toast.error('Erreur lors de la suppression');
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="flex-between mb-20" style={{ marginTop: '20px' }}>
        <h1 style={{ color: 'var(--text-dark)' }}>
          <FaBullhorn style={{ marginRight: '10px', color: 'var(--warning)' }} />
          Communication
        </h1>
        {isBureau && (
          <button 
            className="btn btn-primary"
            onClick={() => {
              setFormData({ title: '', content: '', isPinned: false });
              setShowModal(true);
            }}
          >
            <FaPlus /> Nouvelle publication
          </button>
        )}
      </div>

      {posts.length === 0 ? (
        <div className="card text-center" style={{ padding: '60px 20px' }}>
          <div style={{ fontSize: '64px', marginBottom: '20px' }}>📢</div>
          <h3 style={{ color: 'var(--text-light)', marginBottom: '10px' }}>
            Aucune publication pour le moment
          </h3>
          <p style={{ color: 'var(--text-light)' }}>
            {isBureau ? 'Créez la première publication !' : 'Les actualités apparaîtront ici'}
          </p>
        </div>
      ) : (
        <div>
          {posts.map(post => (
            <div key={post.id} className="card mb-20">
              <div className="flex-between mb-10">
                <div>
                  {post.isPinned && (
                    <span className="badge badge-warning" style={{ marginRight: '10px' }}>
                      📌 Épinglé
                    </span>
                  )}
                  <span style={{ fontSize: '14px', color: 'var(--text-light)' }}>
                    Par {post.authorName} • {post.createdAt && format(new Date(post.createdAt.seconds * 1000), 'dd MMMM yyyy à HH:mm', { locale: fr })}
                  </span>
                </div>
                {isBureau && (
                  <button 
                    className="btn btn-danger"
                    style={{ padding: '6px 12px', fontSize: '12px' }}
                    onClick={() => handleDelete(post.id)}
                  >
                    <FaTrash />
                  </button>
                )}
              </div>
              
              <h2 style={{ color: 'var(--text-dark)', marginBottom: '15px', fontSize: '24px' }}>
                {post.title}
              </h2>
              
              <p style={{ color: 'var(--text-dark)', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                {post.content}
              </p>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Nouvelle publication</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Titre *</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Contenu *</label>
                <textarea
                  className="form-textarea"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  rows="8"
                  required
                />
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={formData.isPinned}
                    onChange={(e) => setFormData({ ...formData, isPinned: e.target.checked })}
                  />
                  <span>Épingler cette publication</span>
                </label>
              </div>

              <div className="flex gap-10" style={{ marginTop: '20px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Publier
                </button>
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  style={{ flex: 1 }}
                  onClick={() => setShowModal(false)}
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
