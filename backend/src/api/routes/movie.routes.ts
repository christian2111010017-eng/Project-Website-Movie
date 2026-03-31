import { Router } from 'express';
// Perbaikan: Tambah satu level ../
import * as MovieController from '../../controllers/movie.controller';
import { protect } from '../middlewares/auth.middleware';

const router = Router();

router.get('/popular', MovieController.getPopularMovies);
router.get('/details/:id', MovieController.getMovieDetails);
router.post('/favorite', protect, MovieController.addFavorite);

export default router;