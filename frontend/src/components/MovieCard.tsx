export default function MovieCard({ movie }: { movie: any }) {
  return (
    <div className="bg-slate-800 rounded-lg overflow-hidden shadow-lg hover:scale-105 transition-transform duration-300">
      <img 
        src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`} 
        alt={movie.title}
        className="w-full h-72 object-cover"
      />
      <div className="p-4">
        <h3 className="font-bold truncate">{movie.title}</h3>
        <p className="text-sm text-gray-400 mt-1">{movie.release_date?.split('-')[0]}</p>
        <div className="flex items-center gap-2 mt-2 text-yellow-400">
          <span>★</span>
          <span>{movie.vote_average?.toFixed(1)}</span>
        </div>
      </div>
    </div>
  )
}