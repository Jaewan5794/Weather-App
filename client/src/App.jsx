import { useState } from 'react';
import SearchBar from './components/SearchBar.jsx';
import WeatherCard from './components/WeatherCard.jsx';
import ForecastStrip from './components/ForecastStrip.jsx';
import { getWeather, getForecast } from './api/weather.js';

export default function App() {
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [unit, setUnit] = useState('C');

  async function handleSearch(city) {
    setLoading(true);
    setError(null);
    try {
      const [weatherData, forecastData] = await Promise.all([
        getWeather(city),
        getForecast(city),
      ]);
      setWeather(weatherData);
      setForecast(forecastData);
    } catch (err) {
      setError(err.message);
      setWeather(null);
      setForecast(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <h1 className="app-title">Weather</h1>
      <SearchBar onSearch={handleSearch} loading={loading} />
      {error && <p className="error-message">{error}</p>}
      {weather && (
        <WeatherCard
          weather={weather}
          unit={unit}
          onToggleUnit={() => setUnit(u => u === 'C' ? 'F' : 'C')}
        />
      )}
      {forecast && <ForecastStrip forecast={forecast} unit={unit} />}
    </div>
  );
}
