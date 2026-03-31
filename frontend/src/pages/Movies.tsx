// pages/Movies.tsx
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

interface Movie {
  id: number;
  title: string;
  poster_path: string | null;
  vote_average: number;
  release_date: string;
}

const IMAGE_BASE = 'https://image.tmdb.org/t/p/w500'

const DUMMY_MOVIES: Movie[] = [
  { id: 201, title: 'John Wick', poster_path: '/fZPSd91yRes9Jvp1CAExACwqzQq.jpg', vote_average: 7.8, release_date: '2014' },
  { id: 202, title: 'Mad Max: Fury Road', poster_path: '/8tZYtuWezp8JbcsvHYO0O46tFbo.jpg', vote_average: 8.1, release_date: '2015' },
  { id: 203, title: 'Avengers: Endgame', poster_path: '/or06FN3Dka5tukK1e9sl16pB3iy.jpg', vote_average: 8.4, release_date: '2019' },
  { id: 204, title: 'The Dark Knight', poster_path: '/qJ2tW6WMUDux911r6m7haRef0WH.jpg', vote_average: 9.0, release_date: '2008' },
  { id: 205, title: 'Inception', poster_path: '/9gk7adHYeDvHkCSEqAvQNLV5Ber.jpg', vote_average: 8.8, release_date: '2010' },
  { id: 206, title: 'Spider-Man: No Way Home', poster_path: '/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg', vote_average: 8.2, release_date: '2021' },
  { id: 207, title: 'Dune', poster_path: '/d5NXSklXo0qyIYkgV94XAgMIckC.jpg', vote_average: 8.0, release_date: '2021' },
  { id: 208, title: 'Oppenheimer', poster_path: '/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg', vote_average: 8.5, release_date: '2023' },
];

const genres = ['All', 'Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi']

export default function Movies() {
  const [movies, setMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)
  const [activeGenre, setActiveGenre] = useState('All')

  useEffect(() => {
    const fetchMovies = async () => {
      setLoading(true)
      try {
        const res = await api.get('/discover/movie')
        const data = (res.data.results || []).filter((m: Movie) => m.poster_path)
        setMovies(data.length > 0 ? data : DUMMY_MOVIES)
      } catch (error) {
        setMovies(DUMMY_MOVIES)
      } finally {
        setLoading(false)
      }
    }
    fetchMovies()
  }, [])

  return (
    <div className="bg-[#0a0c10] text-white min-h-screen pt-24 pb-20 px-4 md:px-12">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <h1 className="text-4xl font-extrabold mb-2 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
          Discover Movies
        </h1>
        <p className="text-gray-400 mb-6">Explore the latest and greatest in cinema.</p>
        
        {/* Genre Filter (Static UI) */}
        <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
          {genres.map(genre => (
            <button 
              key={genre} 
              onClick={() => setActiveGenre(genre)}
              className={`px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all border ${
                activeGenre === genre 
                  ? 'bg-cyan-500 text-black border-cyan-500 shadow-lg shadow-cyan-500/30' 
                  : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10'
              }`}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Movies */}
      <div className="max-w-7xl mx-auto">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="aspect-[2/3] bg-gray-800/50 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {movies.map(movie => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// --- Movie Card Component ---
function MovieCard({ movie }: { movie: Movie }) {
  const imageUrl = movie.poster_path ? `${IMAGE_BASE}${movie.poster_path}` : `https://via.placeholder.com/500x750/1a1a1a/ffffff?text=No+Image`
  
  return (
    <Link to={`/movie/${movie.id}`} className="block group cursor-pointer">
      <div className="relative rounded-2xl overflow-hidden shadow-xl aspect-[2/3] bg-gray-900 border border-gray-800 transition-all duration-500 hover:scale-105 hover:border-cyan-500 hover:z-10 hover:shadow-cyan-500/20 group-hover:shadow-2xl">
        <img src={imageUrl} alt={movie.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
        
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-4">
          <h4 className="text-sm font-bold text-white line-clamp-2 mb-1">{movie.title}</h4>
          <div className="flex items-center gap-2 text-[11px] text-gray-300">
            <span className="text-yellow-400">★ {movie.vote_average?.toFixed(1)}</span>
            <span>{movie.release_date?.split('-')[0]}</span>
          </div>
        </div>
      </div>
      <h3 className="mt-3 text-sm font-semibold text-gray-200 truncate group-hover:text-cyan-400 transition">{movie.title}</h3>
    </Link>
  )
}