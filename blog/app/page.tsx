'use client'

import { useEffect, useState } from 'react'

// Tipo per un blog post
interface BlogPost {
  id: string
  title: string
  content: string
  author: string
  createdAt: string
}

export default function Home() {
  // Stato per la lista dei blog posts
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([])
  // Stato per il post selezionato (per visualizzare/modificare)
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null)
  // Stato per il form (creazione/modifica)
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    author: ''
  })
  // Stato per modalità form: 'create' o 'edit'
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create')
  // Stato per il caricamento
  const [loading, setLoading] = useState(true)
  // Stato per messaggi di errore/successo
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  // Funzione per caricare tutti i blog posts
  const fetchBlogPosts = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/blog')
      const data = await response.json()
      setBlogPosts(data.posts || [])
    } catch (error) {
      showMessage('error', 'Errore nel caricamento dei blog posts')
      console.error('Error fetching blog posts:', error)
    } finally {
      setLoading(false)
    }
  }

  // Carica i blog posts all'avvio
  useEffect(() => {
    fetchBlogPosts()
  }, [])

  // Funzione per visualizzare i dettagli di un post
  const handleViewPost = async (id: string) => {
    try {
      const response = await fetch(`/api/blog/${id}`)
      if (response.ok) {
        const post = await response.json()
        setSelectedPost(post)
        setFormMode('edit')
      } else {
        showMessage('error', 'Errore nel caricamento del post')
      }
    } catch (error) {
      showMessage('error', 'Errore nel caricamento del post')
      console.error('Error fetching post:', error)
    }
  }

  // Funzione per iniziare la modifica di un post
  const handleEditPost = (post: BlogPost) => {
    setSelectedPost(post)
    setFormData({
      title: post.title,
      content: post.content,
      author: post.author
    })
    setFormMode('edit')
    setSelectedPost(null) // Chiudi la vista dettaglio
  }

  // Funzione per eliminare un post
  const handleDeletePost = async (id: string) => {
    if (!confirm('Sei sicuro di voler eliminare questo post?')) {
      return
    }

    try {
      const response = await fetch(`/api/blog/${id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        showMessage('success', 'Post eliminato con successo')
        fetchBlogPosts() // Ricarica la lista
        if (selectedPost?.id === id) {
          setSelectedPost(null) // Chiudi la vista se stavi visualizzando questo post
        }
      } else {
        showMessage('error', 'Errore nell\'eliminazione del post')
      }
    } catch (error) {
      showMessage('error', 'Errore nell\'eliminazione del post')
      console.error('Error deleting post:', error)
    }
  }

  // Funzione per salvare (creare o modificare) un post
  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      let response
      if (formMode === 'create') {
        // Crea un nuovo post
        response = await fetch('/api/blog', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        })
      } else {
        // Modifica un post esistente
        if (!selectedPost) return
        response = await fetch(`/api/blog/${selectedPost.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(formData)
        })
      }

      if (response.ok) {
        showMessage('success', formMode === 'create' ? 'Post creato con successo' : 'Post aggiornato con successo')
        // Reset form
        setFormData({ title: '', content: '', author: '' })
        setFormMode('create')
        setSelectedPost(null)
        fetchBlogPosts() // Ricarica la lista
      } else {
        showMessage('error', 'Errore nel salvataggio del post')
      }
    } catch (error) {
      showMessage('error', 'Errore nel salvataggio del post')
      console.error('Error saving post:', error)
    }
  }

  // Funzione per mostrare messaggi
  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text })
    setTimeout(() => setMessage(null), 3000)
  }

  // Funzione per annullare la modifica
  const handleCancelEdit = () => {
    setFormData({ title: '', content: '', author: '' })
    setFormMode('create')
    setSelectedPost(null)
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
      <h1 style={{ textAlign: 'center', marginBottom: '30px', color: '#333' }}>
        Blog Posts Manager
      </h1>

      {/* Messaggio di successo/errore */}
      {message && (
        <div
          style={{
            padding: '12px',
            marginBottom: '20px',
            borderRadius: '4px',
            backgroundColor: message.type === 'success' ? '#d4edda' : '#f8d7da',
            color: message.type === 'success' ? '#155724' : '#721c24',
            border: `1px solid ${message.type === 'success' ? '#c3e6cb' : '#f5c6cb'}`
          }}
        >
          {message.text}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
        {/* Form per creare/modificare post */}
        <div style={{ backgroundColor: '#f9f9f9', padding: '20px', borderRadius: '8px', border: '1px solid #ddd' }}>
          <h2 style={{ marginTop: 0, marginBottom: '20px', color: '#333' }}>
            {formMode === 'create' ? 'Crea Nuovo Post' : 'Modifica Post'}
          </h2>
          <form onSubmit={handleSavePost}>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>
                Titolo:
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
                placeholder="Inserisci il titolo"
              />
            </div>
            <div style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>
                Contenuto:
              </label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                required
                rows={6}
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                  resize: 'vertical',
                  boxSizing: 'border-box'
                }}
                placeholder="Inserisci il contenuto"
              />
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold', color: '#555' }}>
                Autore:
              </label>
              <input
                type="text"
                value={formData.author}
                onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                required
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px',
                  boxSizing: 'border-box'
                }}
                placeholder="Inserisci l'autore"
              />
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="submit"
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: 'bold'
                }}
              >
                {formMode === 'create' ? 'Crea Post' : 'Aggiorna Post'}
              </button>
              {formMode === 'edit' && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: '#6c757d',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '16px'
                  }}
                >
                  Annulla
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Dettaglio del post selezionato */}
        <div style={{ backgroundColor: '#f9f9f9', padding: '20px', borderRadius: '8px', border: '1px solid #ddd' }}>
          <h2 style={{ marginTop: 0, marginBottom: '20px', color: '#333' }}>
            Dettaglio Post
          </h2>
          {selectedPost ? (
            <div>
              <h3 style={{ color: '#007bff', marginBottom: '10px' }}>{selectedPost.title}</h3>
              <p style={{ color: '#666', marginBottom: '15px', whiteSpace: 'pre-wrap' }}>
                {selectedPost.content}
              </p>
              <p style={{ fontSize: '14px', color: '#888', marginBottom: '15px' }}>
                <strong>Autore:</strong> {selectedPost.author}
              </p>
              <p style={{ fontSize: '14px', color: '#888', marginBottom: '20px' }}>
                <strong>Data:</strong> {new Date(selectedPost.createdAt).toLocaleString('it-IT')}
              </p>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => handleEditPost(selectedPost)}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#28a745',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  Modifica
                </button>
                <button
                  onClick={() => handleDeletePost(selectedPost.id)}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#dc3545',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  Elimina
                </button>
                <button
                  onClick={() => setSelectedPost(null)}
                  style={{
                    padding: '8px 16px',
                    backgroundColor: '#6c757d',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '14px'
                  }}
                >
                  Chiudi
                </button>
              </div>
            </div>
          ) : (
            <p style={{ color: '#888', fontStyle: 'italic' }}>
              Seleziona un post dalla lista per vedere i dettagli
            </p>
          )}
        </div>
      </div>

      {/* Lista di tutti i blog posts */}
      <div>
        <h2 style={{ marginBottom: '20px', color: '#333' }}>
          Lista Blog Posts ({blogPosts.length})
        </h2>
        {loading ? (
          <p style={{ textAlign: 'center', color: '#888' }}>Caricamento...</p>
        ) : blogPosts.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#888', fontStyle: 'italic' }}>
            Nessun blog post disponibile
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '15px' }}>
            {blogPosts.map((post) => (
              <div
                key={post.id}
                style={{
                  backgroundColor: '#fff',
                  padding: '15px',
                  borderRadius: '8px',
                  border: '1px solid #ddd',
                  cursor: 'pointer',
                  transition: 'box-shadow 0.2s',
                  boxShadow: selectedPost?.id === post.id ? '0 2px 8px rgba(0,123,255,0.3)' : 'none'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)'
                }}
                onMouseLeave={(e) => {
                  if (selectedPost?.id !== post.id) {
                    e.currentTarget.style.boxShadow = 'none'
                  }
                }}
                onClick={() => handleViewPost(post.id)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ margin: '0 0 10px 0', color: '#333' }}>{post.title}</h3>
                    <p
                      style={{
                        margin: '0 0 10px 0',
                        color: '#666',
                        fontSize: '14px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical'
                      }}
                    >
                      {post.content}
                    </p>
                    <div style={{ display: 'flex', gap: '15px', fontSize: '12px', color: '#888' }}>
                      <span>
                        <strong>Autore:</strong> {post.author}
                      </span>
                      <span>
                        <strong>Data:</strong> {new Date(post.createdAt).toLocaleString('it-IT')}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '5px', marginLeft: '10px' }}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleEditPost(post)
                      }}
                      style={{
                        padding: '5px 10px',
                        backgroundColor: '#28a745',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                      title="Modifica"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDeletePost(post.id)
                      }}
                      style={{
                        padding: '5px 10px',
                        backgroundColor: '#dc3545',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                      title="Elimina"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
