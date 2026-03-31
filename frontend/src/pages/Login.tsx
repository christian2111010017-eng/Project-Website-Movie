import { useState } from 'react'
import api from '../api/axios' // Pastikan import mengarah ke file yang benar
import { useAuthStore } from '../store/authStore'

export default function Login() {
  const [isLogin, setIsLogin] = useState(true)
  const [form, setForm] = useState({ email: '', password: '', username: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  
  const setAuth = useAuthStore(state => state.setAuth)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const url = isLogin ? '/auth/login' : '/auth/register'
      
      const payload = isLogin 
        ? { email: form.email, password: form.password } 
        : form

      // Debugging: Log request sebelum kirim (bisa dihapus nanti)
      console.log('Sending request to:', url, payload);

      const { data } = await api.post(url, payload)
      
      // Debugging: Log response
      console.log('Response:', data);

      if (data.success) {
        setAuth(data.user, data.token)
        // Opsional: Redirect ke halaman home setelah login berhasil
        // navigate('/') 
      } else {
        setError(data.message || 'Login gagal')
      }
    } catch (err: any) {
      console.error('Error catch:', err);
      setError(err.response?.data?.message || 'Terjadi kesalahan jaringan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      
      {/* Background Section */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=1920" 
          alt="Background" 
          className="h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 to-transparent" />
      </div>

      {/* Logo */}
      <div className="absolute top-6 left-6 md:left-12 z-20">
        <h1 className="text-red-600 text-3xl md:text-4xl font-bold tracking-wider select-none">
          CINEVERSE
        </h1>
      </div>

      {/* Form Container */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-20">
        <div className="w-full max-w-md space-y-8 rounded-xl bg-black/70 p-8 shadow-2xl backdrop-blur-sm border border-white/10">
          
          <div className="text-center">
            <h2 className="text-3xl font-bold text-white tracking-wide">
              {isLogin ? 'Sign In' : 'Create Account'}
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              {isLogin ? 'Enter your credentials to continue' : 'Join the ultimate streaming experience'}
            </p>
          </div>

          {error && (
            <div className="bg-red-900/50 border border-red-500 text-red-200 text-sm p-3 rounded-md text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            
            {!isLogin && (
              <div className="relative">
                <input 
                  type="text"
                  placeholder="Username"
                  className="w-full p-4 rounded-md bg-zinc-800/80 text-white placeholder-gray-500 border border-transparent focus:border-red-600 focus:outline-none transition duration-300"
                  value={form.username}
                  onChange={e => setForm({...form, username: e.target.value})}
                  required
                />
              </div>
            )}

            <div className="relative">
              <input 
                type="email" 
                placeholder="Email Address"
                className="w-full p-4 rounded-md bg-zinc-800/80 text-white placeholder-gray-500 border border-transparent focus:border-red-600 focus:outline-none transition duration-300"
                value={form.email}
                onChange={e => setForm({...form, email: e.target.value})}
                required
              />
            </div>

            <div className="relative">
              <input 
                type="password" 
                placeholder="Password"
                className="w-full p-4 rounded-md bg-zinc-800/80 text-white placeholder-gray-500 border border-transparent focus:border-red-600 focus:outline-none transition duration-300"
                value={form.password}
                onChange={e => setForm({...form, password: e.target.value})}
                required
                minLength={6}
              />
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full py-4 px-4 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-md transition transform hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-red-600/30"
            >
              {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Sign Up')}
            </button>
          </form>

          <p className="text-center text-sm text-gray-400 pt-4">
            {isLogin ? "New to CineVerse?" : "Already have an account?"} {' '}
            <button 
              onClick={() => {
                setIsLogin(!isLogin)
                setError('')
              }} 
              className="text-white font-semibold hover:text-red-500 transition focus:outline-none"
            >
              {isLogin ? 'Sign up now' : 'Sign in'}
            </button>
          </p>
          
        </div>
      </div>
    </div>
  )
}