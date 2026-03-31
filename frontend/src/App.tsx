import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Home from './pages/Home'
import Movies from './pages/Movies'
import Series from './pages/Series'
import { useAuthStore } from './store/authStore'

function App() {
  const { token } = useAuthStore()

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-900 text-white">
        <Routes>
          {/* Jika belum login, wajib ke halaman Login */}
          <Route path="/login" element={!token ? <Login /> : <Navigate to="/" />} />
          
          {/* Jika sudah login, bisa akses semua halaman di bawah ini */}
          <Route path="/" element={token ? <Home /> : <Navigate to="/login" />} />
          <Route path="/movies" element={token ? <Movies /> : <Navigate to="/login" />} />
          <Route path="/series" element={token ? <Series /> : <Navigate to="/login" />} />
          
          {/* Fallback: jika URL salah, arahkan ke Home */}
          <Route path="*" element={token ? <Navigate to="/" /> : <Navigate to="/login" />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App