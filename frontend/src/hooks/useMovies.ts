import { useQuery } from '@tanstack/react-query'
import api from '../api/axios'

export const useMovies = (page: number = 1) => {
  return useQuery({
    queryKey: ['movies', page],
    queryFn: async () => {
      const { data } = await api.get(`/movies/popular?page=${page}`)
      return data
    }
  })
}