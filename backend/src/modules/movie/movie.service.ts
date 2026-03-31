import axios from 'axios';
import { PrismaClient } from '@prisma/client';
import redisClient from '../../config/redis';

const prisma = new PrismaClient();
const TMDB_KEY = process.env.TMDB_API_KEY;
const BASE_URL = 'https://api.themoviedb.org/3';

class MovieService {
  async getPopularMovies(page: number) {
    const key = `movies:popular:${page}`;
    const cache = await redisClient.get(key);
    if (cache) return JSON.parse(cache);

    const { data } = await axios.get(`${BASE_URL}/movie/popular`, {
      params: { api_key: TMDB_KEY, page }
    });

    await redisClient.setEx(key, 3600, JSON.stringify(data));
    return data;
  }

  async getMovieDetails(id: number) {
    const key = `movies:detail:${id}`;
    const cache = await redisClient.get(key);
    if (cache) return JSON.parse(cache);

    const { data } = await axios.get(`${BASE_URL}/movie/${id}`, {
      params: { api_key: TMDB_KEY }
    });

    await redisClient.setEx(key, 3600, JSON.stringify(data));
    return data;
  }

  async addFavorite(userId: number, movieId: number, type: string) {
    return prisma.favorite.create({
      data: { userId, movieId, type }
    });
  }
}

export default new MovieService();