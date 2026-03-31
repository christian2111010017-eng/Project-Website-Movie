// pages/Series.tsx
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'

interface Series {
  id: number;
  name: string; // Di API TV Shows biasanya pakai 'name' bukan 'title'
  poster_path: string | null;
  vote_average: number;
  first_air_date: string;
}

const IMAGE_BASE = 'https://image.tmdb.org/t/p/w500'

const DUMMY_SERIES: Series[] = [
  { id: 101, name: 'Stranger Things', poster_path: '/49WJfeN0moxb9IPfGn8AIqMGskD.jpg', vote_average: 8.7, first_air_date: '2022' },
  { id: 102, name: 'Wednesday', poster_path: '/9PFonBhy4cQy7Jz20NpMygczOkv.jpg', vote_average: 8.5, first_air_date: '2023' },
  { id: 103, name: 'Squid Game', poster_path: '/dDlEmu3EZ0Pgg93K2SVNLCjCSvE.jpg', vote_average: 8.9, first_air_date: '2021' },
  { id: 104, name: 'Breaking Bad', poster_path: '/ggFHVNu6YYI5L9pCfOacjizRGt.jpg', vote_average: 9.5, first_air_date: '2008' },
  { id: 105, name: 'The Last of Us', poster_path: '/uKvVjHNqB5VmOrdxqAt2F7J78ED.jpg', vote_average: 8.8, first_air_date: '2023' },
  { id: 106, name: 'Arcane', poster_path: '/fqldf2t8ztc9aiwn3k6mlX3tvRT.jpg', vote_average: 9.0, first_air_date: '2021' },
  { id: 107, name: 'The Mandalorian', poster_path: '/sWgBv7LV2PRoQgkxw8dYAgYChb.jpg', vote_average: 8.3, first_air_date: '2019' },
  { id: 108, name: 'House of the Dragon', poster_path: '/z2Pi0GqoVP3zDTRaXJFsmoWxxhg.jpg', vote_average: 8.4, first_air_date: '2022' },
];

const genres = ['All', 'Drama', 'Sci-Fi', 'Fantasy', 'Thriller', 'Comedy']

export default function Series() {
  const [series, setSeries] = useState<Series[]>([])
  const [loading, setLoading] = useState(true)
  const [activeGenre, setActiveGenre] = useState('All')

  useEffect(() => {
    const fetchSeries = async () => {
      setLoading(true)
      try {
        const res = await api.get('/discover/tv')
        const data = (res.data.results || []).filter((s: Series) => s.poster_path)
        setSeries(data.length > 0 ? data : DUMMY_SERIES)
      } catch (error) {
        setSeries(DUMMY_SERIES)
      } finally {
        setLoading(false)
      }
    }
    fetchSeries()
  }, [])

  return (
    <div className="bg-[#0a0c10] text-white min-h-screen pt-24 pb-20 px-4 md:px-12">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <h1 className="text-4xl font-extrabold mb-2 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
          Popular Series
        </h1>
        <p className="text-gray-400 mb-6">Binge-watch the most talked-about TV shows.</p>
        
        {/* Genre Filter */}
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

      {/* Grid Series */}
      <div className="max-w-7xl mx-auto">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="aspect-[2/3] bg-gray-800/50 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {series.map(show => (
              <SeriesCard key={show.id} show={show} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// --- Series Card Component ---
function SeriesCard({ show }: { show: Series }) {
  const imageUrl = show.poster_path ? `${IMAGE_BASE}${show.poster_path}` : `https://via.placeholder.com/500x750/1a1a1a/ffffff?text=No+Image`
  
  return (
    <Link to={`/series/${show.id}`} className="block group cursor-pointer">
      <div className="relative rounded-2xl overflow-hidden shadow-xl aspect-[2/3] bg-gray-900 border border-gray-800 transition-all duration-500 hover:scale-105 hover:border-cyan-500 hover:z-10 hover:shadow-cyan-500/20 group-hover:shadow-2xl">
        <img src={imageUrl} alt={show.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
        
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-4">
          <h4 className="text-sm font-bold text-white line-clamp-2 mb-1">{show.name}</h4>
          <div className="flex items-center gap-2 text-[11px] text-gray-300">
            <span className="text-yellow-400">★ {show.vote_average?.toFixed(1)}</span>
            <span>{show.first_air_date?.split('-')[0]}</span>
          </div>
        </div>
      </div>
      <h3 className="mt-3 text-sm font-semibold text-gray-200 truncate group-hover:text-cyan-400 transition">{show.name}</h3>
    </Link>
  )
}