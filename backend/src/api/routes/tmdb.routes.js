// Contoh di backend/src/routes/tmdb.routes.ts
import { Router } from 'express';
import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();
const router = Router();
const TMDB_API_KEY = process.env.TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";

// Endpoint Proxy untuk mencari film
router.get('/search/movie', async (req, res) => {
  try {
    const { query } = req.query; // Ambil query dari frontend
    const response = await axios.get(`${BASE_URL}/search/movie`, {
      params: {
        api_key: TMDB_API_KEY,
        query: query
      }
    });
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Error fetching movies" });
  }
});

// Endpoint Proxy untuk trending
router.get('/trending/movie/week', async (req, res) => {
  try {
    const response = await axios.get(`${BASE_URL}/trending/movie/week`, {
      params: { api_key: TMDB_API_KEY }
    });
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ message: "Error fetching trending" });
  }
});

export default router;