// pages/Home.tsx
import { useState, useEffect, useRef, FormEvent } from 'react'
import { Link } from 'react-router-dom' // <-- SUDAH DITAMBAHKAN
import { useAuthStore } from '../store/authStore'
import api from '../api/axios'

// --- 1. TYPE DEFINITIONS (Interfaces) ---
interface Movie {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  release_date: string;
  overview: string;
}

interface ToastProps {
  message: string;
  type: 'success' | 'info' | 'error';
  onClose: () => void;
}

interface MovieRowProps {
  title: string;
  icon: string;
  data: Movie[];
  loading: boolean;
  onAdd: () => void;
}

interface MovieCardProps {
  movie: Movie;
  onAdd?: () => void;
}

interface TopTenCardProps {
  movie: Movie;
  rank: number;
  loading: boolean;
}

// --- KONFIGURASI GAMBAR ---
const IMAGE_BASE = 'https://image.tmdb.org/t/p/w500'
const IMAGE_BACKDROP = 'https://image.tmdb.org/t/p/original'

// --- DATA DUMMY ---
const DUMMY_TRENDING: Movie[] = [
  { id: 101, title: 'Stranger Things', poster_path: '/49WJfeN0moxb9IPfGn8AIqMGskD.jpg', backdrop_path: '/56v2KjBlU4XaOv9rVYEQypROD7P.jpg', vote_average: 8.7, release_date: '2022', overview: 'Kids fight monsters in the 80s.' },
  { id: 102, title: 'Wednesday', poster_path: '/9PFonBhy4cQy7Jz20NpMygczOkv.jpg', backdrop_path: '/iHSwvRVsRyxpX7FE7GbviaDvgGZ.jpg', vote_average: 8.5, release_date: '2023', overview: 'Wednesday Addams investigates a murder spree.' },
  { id: 104, title: 'Squid Game', poster_path: '/dDlEmu3EZ0Pgg93K2SVNLCjCSvE.jpg', backdrop_path: '/oaGvjB0DvdhXhOAuADfHb261ZHa.jpg', vote_average: 8.9, release_date: '2021', overview: 'Deadly children games for cash.' },
  { id: 105, title: 'Breaking Bad', poster_path: '/ggFHVNu6YYI5L9pCfOacjizRGt.jpg', backdrop_path: '/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg', vote_average: 9.5, release_date: '2008', overview: 'High school chemistry teacher turned meth manufacturer.' },
  { id: 106, title: 'The Last of Us', poster_path: '/uKvVjHNqB5VmOrdxqAt2F7J78ED.jpg', backdrop_path: '/uDgy6hyPd82kOHh6I95FLtLnj6p.jpg', vote_average: 8.8, release_date: '2023', overview: 'Joel and Ellie cross the US.' },
];

const DUMMY_ACTION: Movie[] = [
  { id: 201, title: 'John Wick', poster_path: '/fZPSd91yRes9Jvp1CAExACwqzQq.jpg', backdrop_path: '/vVpEOvdxVBP2aV166j5KLVopLnY.jpg', vote_average: 7.8, release_date: '2014', overview: '' },
  { id: 202, title: 'Mad Max: Fury Road', poster_path: '/8tZYtuWezp8JbcsvHYO0O46tFbo.jpg', backdrop_path: '/phszHPFVhPHhMZgo0fWTKBDQsJA.jpg', vote_average: 8.1, release_date: '2015', overview: '' },
  { id: 203, title: 'Avengers: Endgame', poster_path: '/or06FN3Dka5tukK1e9sl16pB3iy.jpg', backdrop_path: '/7RyHsO4yDXtBv1zUU3mTpHeQ0d5.jpg', vote_average: 8.4, release_date: '2019', overview: '' },
  { id: 204, title: 'The Dark Knight', poster_path: '/qJ2tW6WMUDux911r6m7haRef0WH.jpg', backdrop_path: '/nMKdUUepR0i5zn0y1T4CsSB5chy.jpg', vote_average: 9.0, release_date: '2008', overview: '' },
  { id: 205, title: 'Inception', poster_path: '/9gk7adHYeDvHkCSEqAvQNLV5Ber.jpg', backdrop_path: '/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg', vote_average: 8.8, release_date: '2010', overview: '' },
];

const DUMMY_TOP_RATED: Movie[] = [
  { id: 301, title: 'The Godfather', poster_path: '/3bhkrj58Vtu7enYsRolD1fZdja1.jpg', backdrop_path: '/tmU7GeKVybMWFButWEGl2M4GeiP.jpg', vote_average: 9.2, release_date: '1972', overview: '' },
  { id: 303, title: 'Inception', poster_path: '/9gk7adHYeDvHkCSEqAvQNLV5Ber.jpg', backdrop_path: '/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg', vote_average: 8.8, release_date: '2010', overview: '' },
  { id: 304, title: 'Parasite', poster_path: '/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg', backdrop_path: '/TU9NIjwzjoKPw4HoE8lokFc3Lxi.jpg', vote_average: 8.6, release_date: '2019', overview: '' },
  { id: 305, title: 'Interstellar', poster_path: '/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg', backdrop_path: '/xJHokMbljvjADYdit5fK5VQsXEG.jpg', vote_average: 8.7, release_date: '2014', overview: '' },
  { id: 306, title: 'Pulp Fiction', poster_path: '/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg', backdrop_path: '/suaEOtk1N1sgg2MTM7oZd2cfVp3.jpg', vote_average: 8.9, release_date: '1994', overview: '' },
  { id: 307, title: 'Fight Club', poster_path: '/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg', backdrop_path: '/hZkgoQYus5vegHoetLkCJzb17zJ.jpg', vote_average: 8.8, release_date: '1999', overview: '' },
  { id: 309, title: 'The Matrix', poster_path: '/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg', backdrop_path: '/fNG7i7RqMErkcqhohV2a6cV1Ehy.jpg', vote_average: 8.7, release_date: '1999', overview: '' },
  { id: 310, title: 'Goodfellas', poster_path: '/aKuFiU82s5ISJpGZp7YkIr3kCUd.jpg', backdrop_path: '/sw7mODbXbxaNyYmR9sTwL2dgL34.jpg', vote_average: 8.7, release_date: '1990', overview: '' },
];

// --- IKON ---
const Icons = {
  Play: () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347a1.125 1.125 0 01-1.667-.985V5.653z" /></svg>,
  Plus: () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>,
  Search: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" /></svg>,
  Bell: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" /></svg>,
  Star: () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3"><path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clipRule="evenodd" /></svg>,
  Home: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" /></svg>,
  Film: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 01-1.125-1.125M3.375 19.5h7.5c.621 0 1.125-.504 1.125-1.125m-9.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125m0 3.75h-7.5A1.125 1.125 0 0112 18.375m9.75-12.75c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125m19.5 0v1.5c0 .621-.504 1.125-1.125 1.125M2.25 5.625v1.5c0 .621.504 1.125 1.125 1.125m0 0h17.25m-17.25 0h7.5c.621 0 1.125.504 1.125 1.125M3.375 8.25c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125m17.25-3.75h-7.5A1.125 1.125 0 0012 8.25m9.75 0c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125" /></svg>,
  Tv: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M6 20.25h12m-7.5-3v3m3-3v3m-10.125-3h17.25c.621 0 1.125-.504 1.125-1.125V4.875c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125z" /></svg>,
  Logout: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" /></svg>,
  ChevronLeft: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" /></svg>,
  ChevronRight: () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>,
};

// --- TOAST COMPONENT ---
function Toast({ message, type, onClose }: ToastProps) {
  useEffect(() => { const timer = setTimeout(onClose, 3000); return () => clearTimeout(timer); }, [onClose]);
  const bgColor = type === 'success' ? 'bg-gradient-to-r from-green-600 to-emerald-500' : 'bg-gradient-to-r from-blue-600 to-cyan-500';
  return (
    <div className={`fixed bottom-5 right-5 ${bgColor} text-white px-6 py-3 rounded-full shadow-2xl z-[100] flex items-center gap-2 animate-bounce-in`}>
      {message}
    </div>
  )
}

export default function Home() {
  // --- STATE MANAGEMENT ---
  const logout = useAuthStore((state) => state.logout)
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  
  // Data State
  const [heroMovie, setHeroMovie] = useState<Movie | null>(null)
  const [trending, setTrending] = useState<Movie[]>([])
  const [topRated, setTopRated] = useState<Movie[]>([])
  const [actionMovies, setActionMovies] = useState<Movie[]>([])
  
  // UI State
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)
  
  // Toast State
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error'; onClose: () => void } | null>(null)

  // --- HELPER: FILTER DATA ---
  const filterValidMovies = (movies: Movie[]) => {
    if (!movies || !Array.isArray(movies)) return [];
    return movies.filter(movie => movie.poster_path && movie.backdrop_path);
  };

  // --- FETCH DATA ---
  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true)
      try {
        const [trendRes, topRes, actionRes] = await Promise.all([
          api.get('/trending').catch(() => ({ data: { results: [] } })),
          api.get('/top-rated').catch(() => ({ data: { results: [] } })),
          api.get('/discover/28').catch(() => ({ data: { results: [] } })),
        ])

        const trendData = filterValidMovies(trendRes.data.results as Movie[] || []);
        const topData = filterValidMovies(topRes.data.results as Movie[] || []);
        const actionData = filterValidMovies(actionRes.data.results as Movie[] || []);

        setTrending(trendData.length > 0 ? trendData : DUMMY_TRENDING);
        setTopRated(topData.length > 0 ? topData : DUMMY_TOP_RATED);
        setActionMovies(actionData.length > 0 ? actionData : DUMMY_ACTION);

        const allData = trendData.length > 0 ? trendData : DUMMY_TRENDING;
        if (allData.length > 0) {
          const validHeroes = allData.filter(m => m.backdrop_path);
          setHeroMovie(validHeroes[Math.floor(Math.random() * validHeroes.length)] || DUMMY_TRENDING[0]);
        }
        
      } catch (error) {
        console.error("Error fetching data, using dummy", error)
        setTrending(DUMMY_TRENDING); 
        setTopRated(DUMMY_TOP_RATED); 
        setActionMovies(DUMMY_ACTION); 
        setHeroMovie(DUMMY_TRENDING[0])
      } finally { setLoading(false) }
    }

    fetchAllData()
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // --- HANDLERS ---
  const handleSearch = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!searchQuery.trim()) return
    try {
      const res = await api.get(`/search?query=${encodeURIComponent(searchQuery)}`)
      setSearchResults(filterValidMovies(res.data.results as Movie[] || []))
    } catch (error) {
      const allMovies = [...DUMMY_TRENDING, ...DUMMY_ACTION]
      setSearchResults(allMovies.filter(m => m.title.toLowerCase().includes(searchQuery.toLowerCase())))
    }
  }
  
  const clearSearch = () => { setSearchResults([]); setSearchQuery('') }
  const showToast = (message: string, type: 'success' | 'info' | 'error') => setToast({ message, type, onClose: () => setToast(null) })
  const handleAddList = () => showToast('Added to My List', 'success')

  return (
    <div className="bg-[#0a0c10] text-white min-h-screen font-sans relative overflow-x-hidden">
      
      {toast && <Toast message={toast.message} type={toast.type} onClose={toast.onClose} />}

      {/* NAVBAR */}
      <nav className={`fixed top-0 w-full z-50 py-3 px-4 md:px-8 flex items-center justify-between transition-all duration-500 ${isScrolled ? 'bg-[#0a0c10]/80 backdrop-blur-xl shadow-2xl border-b border-white/5' : 'bg-transparent'}`}>
        <div className="flex items-center gap-6 md:gap-10">
          {/* LOGO DIPASANG LINK KE HOME */}
          <Link to="/" className="flex items-center gap-2 relative group">
            <div className="bg-gradient-to-tr from-blue-600 to-cyan-400 w-10 h-10 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/30 transition-transform group-hover:rotate-12">
              <Icons.Play />
            </div>
            <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-300 tracking-tight hidden sm:block">StreamVibe</span>
          </Link>
          
          {/* MENU NAVBAR DESKTOP DIPASANG LINK */}
          <ul className="hidden lg:flex gap-8 text-sm font-medium items-center">
            <Link to="/" className="flex items-center gap-2 text-white hover:text-cyan-300 transition border-b-2 border-cyan-400 pb-1"><Icons.Home /> Home</Link>
            <Link to="/movies" className="flex items-center gap-2 text-gray-400 hover:text-white transition"><Icons.Film /> Movies</Link>
            <Link to="/series" className="flex items-center gap-2 text-gray-400 hover:text-white transition"><Icons.Tv /> Series</Link>
          </ul>
        </div>
        <div className="flex items-center gap-4">
          <form onSubmit={handleSearch} className="hidden md:flex items-center bg-white/5 rounded-full px-4 py-2 border border-white/10 focus-within:border-cyan-500/50 transition-all hover:bg-white/10 backdrop-blur-sm">
            <Icons.Search />
            <input type="text" placeholder="Search movies..." className="bg-transparent text-sm w-40 lg:w-56 outline-none text-white placeholder-gray-400 ml-2" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </form>
          <button className="hidden md:flex relative text-gray-400 hover:text-white transition p-2 hover:bg-white/5 rounded-full"><Icons.Bell /><span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span></button>
          <div className="hidden md:flex items-center gap-3 cursor-pointer group">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-purple-600 to-blue-500 flex items-center justify-center text-xs font-bold shadow-lg ring-2 ring-white/10 group-hover:ring-white/30 transition">U</div>
            <button onClick={logout} className="text-xs text-gray-400 group-hover:text-red-400 transition hidden lg:block flex items-center gap-1 bg-white/5 px-3 py-1.5 rounded-full border border-white/10"><Icons.Logout /> Logout</button>
          </div>
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden text-white text-2xl p-1 hover:bg-white/10 rounded-lg transition">{mobileMenuOpen ? '×' : '☰'}</button>
        </div>
      </nav>

      {/* MOBILE MENU DIPASANG LINK */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-[#0a0c10]/95 backdrop-blur-lg pt-20 px-6 lg:hidden flex flex-col animate-fade-in">
          <form onSubmit={handleSearch} className="flex items-center bg-white/10 rounded-full px-4 py-3 mb-8 border border-white/10">
            <input type="text" placeholder="Search here..." className="bg-transparent w-full outline-none text-white" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </form>
          <ul className="flex flex-col gap-2 text-lg">
            <Link to="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 py-4 px-4 bg-white/5 rounded-xl text-cyan-400"><Icons.Home /> Home</Link>
            <Link to="/movies" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 py-4 px-4 hover:bg-white/5 rounded-xl text-gray-300"><Icons.Film /> Movies</Link>
            <Link to="/series" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 py-4 px-4 hover:bg-white/5 rounded-xl text-gray-300"><Icons.Tv /> Series</Link>
          </ul>
          <button onClick={logout} className="mt-auto mb-10 flex items-center justify-center gap-2 w-full bg-red-600/20 text-red-400 py-4 rounded-xl font-semibold hover:bg-red-600/30 transition"><Icons.Logout /> Logout</button>
        </div>
      )}

      {/* HERO SECTION */}
      {heroMovie && (
        <div className="relative h-[95vh] w-full overflow-hidden">
          <div className="absolute inset-0 z-10 bg-gradient-to-r from-[#0a0c10] via-[#0a0c10]/80 to-transparent w-full md:w-3/4" />
          <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#0a0c10] via-transparent to-transparent" />
          
          <div className="absolute inset-0 z-0">
            <img 
              src={`${IMAGE_BACKDROP}${heroMovie.backdrop_path}`} 
              alt={heroMovie.title} 
              className="w-full h-full object-cover object-center-top scale-105"
            />
          </div>

          <div className="relative z-20 flex flex-col justify-center h-full px-6 md:px-16 max-w-3xl pt-20">
            <div className="space-y-6">
              <div className="flex gap-3 items-center">
                 <span className="bg-cyan-500/20 text-cyan-300 text-xs font-bold px-3 py-1 rounded-full border border-cyan-500/30">HD</span>
                 <span className="bg-gray-500/20 text-gray-300 text-xs font-bold px-3 py-1 rounded-full border border-gray-500/30">4K</span>
              </div>
              <h1 className="text-5xl md:text-8xl font-extrabold leading-none tracking-tighter drop-shadow-2xl text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400">
                {heroMovie.title}
              </h1>
              <div className="flex gap-5 items-center text-sm text-gray-200 mb-4">
                <span className="flex items-center gap-1.5 text-yellow-400 font-bold text-lg"><Icons.Star /> {heroMovie.vote_average?.toFixed(1)}</span>
                <span className="text-gray-400 border-l border-gray-600 pl-5">{heroMovie.release_date?.split('-')[0]}</span>
              </div>
              <p className="hidden md:block text-gray-300 text-lg leading-relaxed line-clamp-3 max-w-xl drop-shadow-lg">{heroMovie.overview}</p>
              <div className="flex gap-4 pt-4">
                <button onClick={() => showToast('Preparing stream...', 'info')} className="flex items-center gap-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white px-10 py-5 rounded-full font-bold transition transform hover:scale-105 shadow-2xl shadow-cyan-500/40 uppercase tracking-wide text-sm">
                  <Icons.Play /> Watch Now
                </button>
                <button onClick={handleAddList} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white px-6 py-5 rounded-full font-semibold transition border border-white/20 hover:border-white/40">
                  <Icons.Plus /> My List
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MAIN CONTENT */}
      <main className="relative z-20 bg-gradient-to-b from-[#0a0c10] via-[#0f1318] to-[#0a0c10] pb-20 px-0 pt-10 space-y-12 -mt-20">
        
        {searchResults.length > 0 ? (
          <section className="pt-28 px-4 md:px-12 animate-fade-in">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-white">Results for: <span className="text-cyan-400">{searchQuery}</span></h2>
              <button onClick={clearSearch} className="text-sm bg-gray-800/50 px-5 py-2 rounded-full hover:bg-gray-700 transition border border-gray-700">Clear</button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {searchResults.map(movie => <MovieCard key={`search-${movie.id}`} movie={movie} onAdd={handleAddList} />)}
            </div>
          </section>
        ) : (
          <>
            {/* Top 10 */}
            <div className="px-4 md:px-12 pt-24">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-gray-100">🏆 <span className="bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">Top 10 This Week</span></h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                 {topRated.slice(0, 10).map((movie, idx) => (
                   <TopTenCard key={movie.id} movie={movie} rank={idx + 1} loading={loading} />
                 ))}
              </div>
            </div>

            <MovieRow title="Trending Now" icon="🔥" data={trending} loading={loading} onAdd={handleAddList} />
            <MovieRow title="Action Movies" icon="💥" data={actionMovies} loading={loading} onAdd={handleAddList} />
            <MovieRow title="Critically Acclaimed" icon="🎬" data={topRated} loading={loading} onAdd={handleAddList} />
          </>
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-[#08090d] border-t border-gray-800 pt-20 pb-8 px-6 md:px-12 text-gray-400 relative overflow-hidden">
         <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent"></div>
         <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-10 mb-16">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-6">
                <div className="bg-gradient-to-tr from-blue-600 to-cyan-400 w-10 h-10 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-500/20"><Icons.Play /></div>
                <span className="text-xl font-bold text-white">StreamVibe</span>
              </div>
              <p className="text-sm leading-relaxed opacity-70">Your ultimate destination for premium streaming.</p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-5 text-xs uppercase tracking-widest">Menu</h4>
              <ul className="space-y-3 text-sm">
                <li><a href="#" className="hover:text-cyan-400 transition">Movies</a></li>
                <li><a href="#" className="hover:text-cyan-400 transition">Series</a></li>
                <li><a href="#" className="hover:text-cyan-400 transition">Live TV</a></li>
              </ul>
            </div>
             <div>
              <h4 className="text-white font-semibold mb-5 text-xs uppercase tracking-widest">Legal</h4>
              <ul className="space-y-3 text-sm">
                <li><a href="#" className="hover:text-cyan-400 transition">Privacy</a></li>
                <li><a href="#" className="hover:text-cyan-400 transition">Terms</a></li>
              </ul>
            </div>
             <div>
              <h4 className="text-white font-semibold mb-5 text-xs uppercase tracking-widest">Connect</h4>
              <ul className="space-y-3 text-sm">
                <li><a href="#" className="hover:text-cyan-400 transition">Twitter</a></li>
                <li><a href="#" className="hover:text-cyan-400 transition">Instagram</a></li>
              </ul>
            </div>
         </div>
         <div className="max-w-7xl mx-auto border-t border-gray-800 pt-10 text-center text-xs text-gray-600">
            <span>© 2024 StreamVibe Inc. All rights reserved.</span>
         </div>
      </footer>
    </div>
  )
}

// --- COMPONENTS ---

function MovieRow({ title, icon, data, loading, onAdd }: MovieRowProps) {
  const rowRef = useRef<HTMLDivElement>(null)
  if (loading) return <div className="px-4 md:px-12 h-48 bg-gray-900/20 animate-pulse rounded-lg mx-4"></div>

  const scroll = (dir: 'left' | 'right') => { 
    if(rowRef.current) rowRef.current.scrollBy({ left: dir === 'left' ? -800 : 800, behavior: 'smooth' }) 
  }

  return (
    <div className="px-4 md:px-12 relative group">
      <h3 className="text-lg md:text-xl font-bold mb-4 text-gray-100 flex items-center gap-2">
        <span>{icon}</span> {title}
      </h3>
      
      <button onClick={() => scroll('left')} className="absolute left-0 top-1/2 transform -translate-y-1/2 z-10 w-12 h-12 bg-black/60 hover:bg-cyan-600 text-white rounded-full items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-xl ml-1 hidden md:flex backdrop-blur-sm border border-white/10 hover:scale-110">
        <Icons.ChevronLeft />
      </button>
      <button onClick={() => scroll('right')} className="absolute right-0 top-1/2 transform -translate-y-1/2 z-10 w-12 h-12 bg-black/60 hover:bg-cyan-600 text-white rounded-full items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-xl mr-1 hidden md:flex backdrop-blur-sm border border-white/10 hover:scale-110">
        <Icons.ChevronRight />
      </button>

      <div ref={rowRef} className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide scroll-smooth py-2">
        {data.map((movie) => <MovieCard key={movie.id} movie={movie} onAdd={onAdd} />)}
      </div>
    </div>
  )
}

function MovieCard({ movie, onAdd }: MovieCardProps) {
  const imageUrl = movie.poster_path ? `${IMAGE_BASE}${movie.poster_path}` : `https://via.placeholder.com/500x750/1a1a1a/ffffff?text=No+Image`
  
  return (
    <div className="flex-shrink-0 w-[140px] md:w-[180px] relative group cursor-pointer">
      <div className="relative rounded-2xl overflow-hidden shadow-xl aspect-[2/3] bg-gray-900 border border-gray-800 transition-all duration-500 hover:scale-105 hover:border-cyan-500 hover:z-10 hover:shadow-cyan-500/20 group-hover:shadow-2xl">
        <img src={imageUrl} alt={movie.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
        
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-4">
          <h4 className="text-sm font-bold text-white line-clamp-2 mb-1">{movie.title}</h4>
          <div className="flex items-center gap-2 text-[11px] text-gray-300 mb-3">
            <span className="text-yellow-400 flex items-center gap-1"><Icons.Star /> {movie.vote_average?.toFixed(1)}</span>
          </div>
          <button onClick={(e) => { e.stopPropagation(); onAdd && onAdd(); }} className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 p-2.5 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 hover:opacity-90 transition shadow-lg">
            <Icons.Plus /> Add to List
          </button>
        </div>
      </div>
    </div>
  )
}

function TopTenCard({ movie, rank, loading }: TopTenCardProps) {
  if (loading) return <div className="w-full h-48 bg-gray-800 rounded-xl animate-pulse"></div>
  const imageUrl = movie.poster_path ? `${IMAGE_BASE}${movie.poster_path}` : `https://via.placeholder.com/500x750/1a1a1a/ffffff?text=No+Image`
  
  return (
    <div className="relative group cursor-pointer transition-transform duration-300 hover:scale-105 hover:z-10">
       <div className="flex items-end">
          <div className="text-[100px] md:text-[140px] font-black text-transparent bg-clip-text bg-gradient-to-b from-gray-600 to-gray-900 leading-none absolute left-0 bottom-0 z-0 -ml-2" style={{ textShadow: '0 0 20px rgba(0,0,0,0.5)' }}>
             {rank}
          </div>
          <div className="w-full h-[200px] md:h-[280px] ml-8 relative z-10 rounded-xl overflow-hidden border-2 border-gray-700 group-hover:border-cyan-500 transition-all shadow-2xl">
             <img src={imageUrl} alt={movie.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
             <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent flex items-end p-3 opacity-0 group-hover:opacity-100 transition-opacity">
               <h4 className="text-sm font-bold text-white">{movie.title}</h4>
             </div>
          </div>
       </div>
    </div>
  )
}