import { useEffect, useMemo, useState } from 'react'
import './App.css'
import { apiRequest } from './api'

const trends = [
  { label: 'Nebula Tech', tag: '#NeonQuantum', count: '128k posts' },
  { label: 'City Pulse', tag: '#SkyrailNight', count: '52k posts' },
  { label: 'Creators', tag: '#HoloDesign', count: '31k posts' },
  { label: 'Energy', tag: '#FusionGrid', count: '14k posts' },
]

const suggestions = [
  { name: 'Lumen Arc', handle: '@lumen.arc' },
  { name: 'Kai Solaris', handle: '@kai.solaris' },
  { name: 'Mira Vox', handle: '@mira.vox' },
]

const formatTime = (timestamp) => {
  const diff = Date.now() - new Date(timestamp).getTime()
  const minutes = Math.floor(diff / 60000)
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h`
  return `${Math.floor(hours / 24)}d`
}

function App() {
  const [posts, setPosts] = useState([])
  const [composer, setComposer] = useState('')
  const [authMode, setAuthMode] = useState('login')
  const [authForm, setAuthForm] = useState({ name: '', handle: '', email: '', password: '' })
  const [token, setToken] = useState(() => localStorage.getItem('token') || '')
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState('')

  const isAuthenticated = useMemo(() => Boolean(token), [token])

  const loadPosts = async () => {
    try {
      const data = await apiRequest('/posts')
      setPosts(data.posts || [])
    } catch (error) {
      setStatus(error.message)
    }
  }

  const loadProfile = async () => {
    if (!token) return
    try {
      const data = await apiRequest('/me', { token })
      setUser(data.user)
    } catch (error) {
      setStatus(error.message)
    }
  }

  useEffect(() => {
    loadPosts()
  }, [])

  useEffect(() => {
    loadProfile()
  }, [token])

  const handleAuthSubmit = async (event) => {
    event.preventDefault()
    const path = authMode === 'login' ? '/auth/login' : '/auth/register'
    try {
      const payload =
        authMode === 'login'
          ? { email: authForm.email, password: authForm.password }
          : authForm
      const data = await apiRequest(path, { method: 'POST', body: payload })
      setToken(data.token)
      localStorage.setItem('token', data.token)
      setUser(data.user)
      setStatus('')
    } catch (error) {
      setStatus(error.message)
    }
  }

  const handleLogout = () => {
    setToken('')
    localStorage.removeItem('token')
    setUser(null)
  }

  const handlePost = async () => {
    if (!composer.trim()) return
    try {
      await apiRequest('/posts', { method: 'POST', body: { content: composer }, token })
      setComposer('')
      loadPosts()
    } catch (error) {
      setStatus(error.message)
    }
  }

  const toggleLike = async (post) => {
    if (!token) {
      setStatus('Login to like posts')
      return
    }
    try {
      const method = post.liked ? 'DELETE' : 'POST'
      await apiRequest(`/posts/${post.id}/like`, { method, token })
      loadPosts()
    } catch (error) {
      setStatus(error.message)
    }
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">X</div>
        <nav className="nav">
          {['Home', 'Explore', 'Notifications', 'Messages', 'Bookmarks', 'Communities', 'Premium', 'Profile'].map(
            (item) => (
              <button key={item} className="nav-item">
                <span className="nav-icon" />
                <span>{item}</span>
              </button>
            ),
          )}
        </nav>
        <button className="primary-btn">Broadcast</button>
        <div className="profile-card">
          <div className="avatar" />
          <div>
            <p className="profile-name">{user?.name || 'Guest Pilot'}</p>
            <p className="profile-handle">{user?.handle || '@guest'}</p>
          </div>
        </div>
      </aside>

      <main className="feed">
        <header className="feed-header">
          <div>
            <h1>Home</h1>
            <p>Signals from your orbit.</p>
          </div>
          {isAuthenticated ? (
            <button className="ghost-btn" onClick={handleLogout}>
              Logout
            </button>
          ) : (
            <button className="ghost-btn" onClick={() => setAuthMode('login')}>
              Sign in
            </button>
          )}
        </header>

        {!isAuthenticated && (
          <section className="auth-card">
            <div className="auth-toggle">
              <button
                className={authMode === 'login' ? 'primary-btn' : 'ghost-btn'}
                onClick={() => setAuthMode('login')}
              >
                Login
              </button>
              <button
                className={authMode === 'register' ? 'primary-btn' : 'ghost-btn'}
                onClick={() => setAuthMode('register')}
              >
                Register
              </button>
            </div>
            <form onSubmit={handleAuthSubmit} className="auth-form">
              {authMode === 'register' && (
                <>
                  <input
                    placeholder="Full name"
                    value={authForm.name}
                    onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })}
                  />
                  <input
                    placeholder="Handle"
                    value={authForm.handle}
                    onChange={(event) => setAuthForm({ ...authForm, handle: event.target.value })}
                  />
                </>
              )}
              <input
                type="email"
                placeholder="Email"
                value={authForm.email}
                onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })}
              />
              <input
                type="password"
                placeholder="Password"
                value={authForm.password}
                onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })}
              />
              <button type="submit" className="primary-btn">
                {authMode === 'login' ? 'Enter Stream' : 'Create Account'}
              </button>
            </form>
          </section>
        )}

        <section className="composer">
          <div className="avatar lg" />
          <div className="composer-body">
            <input
              placeholder={isAuthenticated ? 'Share a transmission...' : 'Login to transmit'}
              value={composer}
              onChange={(event) => setComposer(event.target.value)}
              disabled={!isAuthenticated}
            />
            <div className="composer-actions">
              <div className="composer-tags">
                <span>Live</span>
                <span>Media</span>
                <span>Pulse</span>
                <span>Scan</span>
              </div>
              <button className="primary-btn" onClick={handlePost} disabled={!isAuthenticated}>
                Transmit
              </button>
            </div>
          </div>
        </section>

        <section className="feed-list">
          {posts.map((post) => (
            <article className="post" key={post.id}>
              <div className="avatar" />
              <div className="post-body">
                <div className="post-meta">
                  <div>
                    <span className="post-name">{post.name}</span>
                    <span className="post-handle">{post.handle}</span>
                    <span className="post-time">· {formatTime(post.created_at)}</span>
                  </div>
                  <button className="ghost-btn">•••</button>
                </div>
                <p>{post.content}</p>
                <div className="post-stats">
                  <button className="ghost-btn" onClick={() => toggleLike(post)}>
                    ❤ {post.likes}
                  </button>
                  <span>↩ Reply</span>
                  <span>⟳ Repost</span>
                  <span>⬆ Share</span>
                </div>
              </div>
            </article>
          ))}
        </section>
        {status && <p className="status">{status}</p>}
      </main>

      <aside className="right-panel">
        <div className="search">
          <input placeholder="Search the stream" />
        </div>
        <div className="panel-card highlight">
          <h3>Pro Pulse</h3>
          <p>Unlock adaptive themes, extended analytics, and neural highlights.</p>
          <button className="primary-btn">Upgrade</button>
        </div>
        <div className="panel-card">
          <h3>Trends for you</h3>
          {trends.map((trend) => (
            <div className="trend" key={trend.tag}>
              <p className="trend-label">{trend.label}</p>
              <p className="trend-tag">{trend.tag}</p>
              <span className="trend-count">{trend.count}</span>
            </div>
          ))}
        </div>
        <div className="panel-card">
          <h3>Suggested pilots</h3>
          {suggestions.map((pilot) => (
            <div className="suggestion" key={pilot.handle}>
              <div className="avatar sm" />
              <div>
                <p className="profile-name">{pilot.name}</p>
                <p className="profile-handle">{pilot.handle}</p>
              </div>
              <button className="ghost-btn">Follow</button>
            </div>
          ))}
        </div>
      </aside>
    </div>
  )
}

export default App
