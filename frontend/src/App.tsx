import { BrowserRouter, Routes, Route, Link, useNavigate, useParams, Navigate, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import axios from 'axios'
import { AuthProvider, useAuth } from './auth'

const api = axios.create({ baseURL: 'http://localhost:3000/api' })

function ThemeToggle() {
  const [dark, setDark] = useState<boolean>(() => document.documentElement.classList.contains('dark'))
  useEffect(() => { document.documentElement.classList.toggle('dark', dark) }, [dark])
  return <button onClick={() => setDark(!dark)} className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-sm font-medium bg-white/10 text-white hover:bg-white/20">{dark ? 'Light' : 'Dark'} mode</button>
}

function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth()
  const loc = useLocation()
  const onLoginPage = loc.pathname === '/'
  return (
    <div className="min-h-screen">
      {!onLoginPage && (
        <header className="border-b border-white/10 bg-neutral-900/40 backdrop-blur">
          <div className="mx-auto max-w-3xl px-4 py-3 flex items-center justify-between">
            <Link to="/feed" className="text-2xl font-bold">Postagram</Link>
            <nav className="flex items-center gap-3">
              {user ? (
                <>
                  <Link to="/create" className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-sm font-medium bg-white text-neutral-900 hover:bg-white/90">Create</Link>
                  <button onClick={logout} className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-sm font-medium bg-white/10 text-white hover:bg-white/20">Logout</button>
                </>
              ) : (
                <Link to="/" className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-sm font-medium bg-white text-neutral-900 hover:bg-white/90">Login</Link>
              )}
              <ThemeToggle />
            </nav>
          </div>
        </header>
      )}
      <main className="mx-auto max-w-3xl px-4 py-6 space-y-6">{children}</main>
      {!onLoginPage && (
        <footer className="border-t border-white/10 py-10 text-center text-sm text-neutral-300">Built with Vite + React + Tailwind</footer>
      )}
    </div>
  )
}

function Avatar({ name }: { name: string }) {
  const initials = name.trim().slice(0, 1).toUpperCase() || 'U'
  return <div className="h-9 w-9 rounded-full bg-white/10 flex items-center justify-center text-sm font-semibold">{initials}</div>
}

function FeedCard({ post }: { post: { id: string; title: string; authorName: string; createdAt: string; content?: string } }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/10 shadow-lg backdrop-blur-xl">
      <div className="flex items-center gap-3 p-3">
        <Avatar name={post.authorName} />
        <div>
          <div className="text-sm font-semibold">{post.authorName}</div>
          <div className="text-xs text-neutral-400">{new Date(post.createdAt).toLocaleString()}</div>
        </div>
        <div className="ml-auto text-xs text-neutral-400">•••</div>
      </div>
      <div className="p-3">
        <Link to={`/posts/${post.id}`} className="block text-lg font-semibold hover:underline">{post.title}</Link>
        {post.content && <p className="mt-1 whitespace-pre-line text-sm text-neutral-300 line-clamp-4">{post.content}</p>}
      </div>
      <div className="flex items-center gap-4 p-3 text-xl">
        <button aria-label="Like">♡</button>
        <Link to={`/posts/${post.id}`} aria-label="Comment">💬</Link>
        <button aria-label="Share">↗</button>
      </div>
    </div>
  )
}

function Feed() {
  const [items, setItems] = useState<Array<{ id: string; title: string; authorName: string; createdAt: string }>>([])
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function load(c?: string | null) {
    try {
      setLoading(true)
      const res = await api.get('/posts', { params: { limit: 5, cursor: c ?? undefined } })
      setItems(prev => c ? [...prev, ...res.data.items] : res.data.items)
      setNextCursor(res.data.nextCursor ?? null)
      setError(null)
    } catch (e: any) {
      setError(e?.response?.data?.title || 'Failed to load posts')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(null) }, [])

  return (
    <div className="space-y-6">
      {items.map(p => (
        <FeedCard key={p.id} post={p as any} />
      ))}
      {error && <div className="text-red-400">{error}</div>}
      <div className="pt-2 text-center">
        {nextCursor ? (
          <button disabled={loading} onClick={() => load(nextCursor)} className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-sm font-medium bg-white/10 text-white hover:bg-white/20 disabled:opacity-50">{loading ? 'Loading...' : 'Load more'}</button>
        ) : (
          <div className="text-neutral-400">{loading ? 'Loading...' : items.length ? 'No more posts' : 'No posts yet'}</div>
        )}
      </div>
    </div>
  )
}

function CreatePost() {
  const { user } = useAuth()
  const nav = useNavigate()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!user) return <Navigate to="/" replace />

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    try {
      await api.post('/posts', { title, content, authorName: user.username })
      nav('/feed')
    } catch (e: any) {
      setError(e?.response?.data?.title || 'Failed to create post')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-white/10 bg-white/10 shadow-lg backdrop-blur-xl p-5 space-y-4">
      <div className="text-xl font-semibold">Create</div>
      <div>
        <label className="block text-sm font-medium text-neutral-200">Title</label>
        <input value={title} onChange={e => setTitle(e.target.value)} className="mt-1 w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-neutral-300/60 focus:outline-none focus:ring-2 focus:ring-white/60" required maxLength={140} />
      </div>
      <div>
        <label className="block text-sm font-medium text-neutral-200">Content</label>
        <textarea value={content} onChange={e => setContent(e.target.value)} className="mt-1 w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-neutral-300/60 focus:outline-none focus:ring-2 focus:ring-white/60" rows={6} required />
      </div>
      {error && <div className="text-red-400">{error}</div>}
      <div className="flex gap-3">
        <button disabled={submitting} className="inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium bg-white text-neutral-900 hover:bg-white/90 disabled:opacity-50">{submitting ? 'Creating...' : 'Post'}</button>
        <button type="button" onClick={() => nav(-1)} className="inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium bg-white/10 text-white hover:bg-white/20">Cancel</button>
      </div>
    </form>
  )
}

function PostDetail() {
  const { id } = useParams()
  const [post, setPost] = useState<any>(null)
  const [comments, setComments] = useState<any[]>([])
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [authorName, setAuthorName] = useState('')
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function loadPost() {
    try {
      const res = await api.get(`/posts/${id}`)
      setPost(res.data)
    } catch (e: any) {
      setError(e?.response?.data?.title || 'Failed to load post')
    }
  }

  async function loadComments(c?: string | null) {
    try {
      setLoading(true)
      const res = await api.get(`/posts/${id}/comments`, { params: { limit: 10, cursor: c ?? undefined } })
      setComments(prev => c ? [...prev, ...res.data.items] : res.data.items)
      setNextCursor(res.data.nextCursor ?? null)
    } catch (e: any) {
      setError(e?.response?.data?.title || 'Failed to load comments')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadPost(); loadComments(null) }, [id])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    try {
      await api.post(`/posts/${id}/comments`, { authorName, content })
      setAuthorName('')
      setContent('')
      await loadComments(null)
    } catch (e: any) {
      setError(e?.response?.data?.title || 'Failed to add comment')
    } finally {
      setSubmitting(false)
    }
  }

  if (!post) return <div>Loading...</div>

  return (
    <div className="space-y-6">
      <div className="feed-card">
        <div className="feed-header">
          <Avatar name={post.authorName} />
          <div>
            <div className="feed-username">{post.authorName}</div>
            <div className="text-xs text-neutral-500">{new Date(post.createdAt).toLocaleString()}</div>
          </div>
          <div className="feed-time">•••</div>
        </div>
        <div className="p-3">
          <div className="text-xl font-semibold">{post.title}</div>
          <p className="mt-2 whitespace-pre-line">{post.content}</p>
        </div>
        <div className="feed-actions">
          <button>♡</button>
          <button>💬</button>
          <button>↗</button>
        </div>
      </div>

      <form onSubmit={submit} className="card p-5 space-y-3">
        <div className="text-lg font-semibold">Add a comment</div>
        <div className="flex items-center gap-3">
          <Avatar name={authorName || 'U'} />
          <input value={authorName} onChange={e => setAuthorName(e.target.value)} className="input" placeholder="Your name" required />
        </div>
        <textarea value={content} onChange={e => setContent(e.target.value)} className="input" rows={3} placeholder="Write a comment..." required />
        <button disabled={submitting} className="btn btn-primary disabled:opacity-50">{submitting ? 'Posting...' : 'Post'}</button>
      </form>

      <div className="space-y-3">
        {comments.map(c => (
          <div key={c.id} className="card p-4">
            <div className="flex items-center gap-3">
              <Avatar name={c.authorName} />
              <div>
                <div className="text-sm font-semibold">{c.authorName}</div>
                <div className="text-xs text-neutral-500">{new Date(c.createdAt).toLocaleString()}</div>
              </div>
            </div>
            <p className="mt-2 whitespace-pre-line">{c.content}</p>
          </div>
        ))}
        <div className="pt-2 text-center">
          {nextCursor ? (
            <button disabled={loading} onClick={() => loadComments(nextCursor)} className="btn btn-secondary disabled:opacity-50">{loading ? 'Loading...' : 'Load more'}</button>
          ) : (
            <div className="text-neutral-500">{loading ? 'Loading...' : 'No more comments'}</div>
          )}
        </div>
      </div>
    </div>
  )
}

function Login() {
  const { user, loginWithEmail, register } = useAuth()
  const nav = useNavigate()
  const [mode, setMode] = useState<'login' | 'signup'>('signup')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => { if (user) nav('/feed', { replace: true }) }, [user, nav])

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (mode === 'signup') {
      const res = register({ username, email, password })
      if (!res.ok) return setError(res.message || 'Signup failed')
      nav('/feed', { replace: true })
    } else {
      const res = loginWithEmail(email, password)
      if (!res.ok) return setError(res.message || 'Login failed')
      nav('/feed', { replace: true })
    }
  }

  const bgUrl = 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=1600&auto=format&fit=crop'

  return (
    <div className="relative min-h-[100vh]">
      <div className="absolute inset-0 -z-10 bg-no-repeat bg-cover bg-center" style={{ backgroundImage: `url(${bgUrl})` }} />
      <div className="absolute inset-0 -z-10 bg-black/40" />

      <div className="min-h-[100vh] flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-white/10 shadow-xl backdrop-blur-xl p-8">
          <div className="flex items-center gap-6 mb-6">
            <button onClick={() => setMode('login')} className={`text-xl font-semibold ${mode==='login' ? 'text-white underline decoration-2 underline-offset-8' : 'text-neutral-300'}`}>Sign in</button>
            <button onClick={() => setMode('signup')} className={`text-xl font-semibold ${mode==='signup' ? 'text-white underline decoration-2 underline-offset-8' : 'text-neutral-300'}`}>Sign up</button>
          </div>
          <div className="mb-6">
            <div className="text-4xl font-extrabold">{mode==='login' ? 'Welcome back!' : 'Create your account'}</div>
            <div className="text-sm text-neutral-300">{mode==='login' ? 'Please login to your account' : 'Start sharing posts with friends'}</div>
          </div>
          <form onSubmit={submit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-sm font-medium text-neutral-200">Username</label>
                <input className="mt-1 w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-neutral-300/60 focus:outline-none focus:ring-2 focus:ring-white/60" value={username} onChange={e => setUsername(e.target.value)} required />
                <div className="text-xs text-neutral-300/70 mt-1">Must be unique</div>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-neutral-200">Email</label>
              <input type="email" className="mt-1 w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-neutral-300/60 focus:outline-none focus:ring-2 focus:ring-white/60" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-200">Password</label>
              <input type="password" className="mt-1 w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-neutral-300/60 focus:outline-none focus:ring-2 focus:ring-white/60" value={password} onChange={e => setPassword(e.target.value)} required />
            </div>
            <div className="flex items-center justify-between text-sm text-neutral-300">
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" className="accent-white" checked={remember} onChange={e => setRemember(e.target.checked)} />
                Remember me
              </label>
              <button type="button" className="text-neutral-100/70">Forgot Password?</button>
            </div>
            {error && <div className="text-red-300">{error}</div>}
            <button className="w-full inline-flex items-center justify-center rounded-lg px-4 py-3 text-base font-medium bg-white text-neutral-900 hover:bg-white/90">{mode === 'signup' ? 'Sign up' : 'Login'}</button>
          </form>
          <div className="mt-4 text-center text-sm text-neutral-300">OR</div>
          <div className="mt-3 flex items-center justify-center gap-3">
            <button className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-sm font-medium bg-white/10 text-white hover:bg-white/20">G</button>
            <button className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-sm font-medium bg-white/10 text-white hover:bg-white/20">f</button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/feed" element={<Feed />} />
            <Route path="/create" element={<CreatePost />} />
            <Route path="/posts/:id" element={<PostDetail />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  )
}
