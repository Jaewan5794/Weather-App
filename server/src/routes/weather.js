import { Router } from 'express';
import { fetchWeatherByCity } from '../services/openweather.js';

const router = Router();

router.get('/', async (req, res) => {
  const { city } = req.query;

  if (!city || !city.trim()) {
    return res.status(400).json({ error: 'City parameter is required' });
  }

  try {
    const weather = await fetchWeatherByCity(city.trim());
    res.json(weather);
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ error: err.message || 'Internal server error' });
  }
});

export default router;
