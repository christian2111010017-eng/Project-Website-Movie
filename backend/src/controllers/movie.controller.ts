import { Request, Response, NextFunction } from 'express';
// Perbaikan: Kurangi satu level ../
import MovieService from '../modules/movie/movie.service';

export const getPopularMovies = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const data = await MovieService.getPopularMovies(page);
    res.json(data);
  } catch (err) {
    next(err);
  }
};

export const getMovieDetails = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = await MovieService.getMovieDetails(parseInt(req.params.id));
    res.json(data);
  } catch (err) {
    next(err);
  }
};

export const addFavorite = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const { movieId, type } = req.body;
    const fav = await MovieService.addFavorite(userId, movieId, type);
    res.status(201).json(fav);
  } catch (err) {
    next(err);
  }
};