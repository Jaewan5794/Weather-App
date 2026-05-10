import { Router } from 'express';
import { fetchForecastByCity } from '../services/openweather.js';

const router = Router();

router.get('/', async (req, res) => {
  const { city } = req.query;

  if (!city || !city.trim()) {
    return res.status(400).json({ error: 'City parameter is required' });
  }

  try {
    const forecast = await fetchForecastByCity(city.trim());
    res.json(forecast);
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ error: err.message || 'Internal server error' });
  }
});

export default router;
