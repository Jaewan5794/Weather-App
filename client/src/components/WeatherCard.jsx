import WeatherIcon from './WeatherIcon.jsx';

export default function WeatherCard({ weather, unit, onToggleUnit }) {
  const { city, country, state, temperature, description, humidity, windSpeed, iconCode } = weather;

  const displayTemp = unit === 'F'
    ? Math.round((temperature * 9 / 5 + 32) * 10) / 10
    : temperature;

  return (
    <div className="weather-card">
      <h2 className="city-name">{city}, {state || country}</h2>
      <WeatherIcon iconCode={iconCode} description={description} />
      <div className="temp-row">
        <p className="temperature">{displayTemp}°{unit}</p>
        <button className="unit-toggle" onClick={onToggleUnit}>
          °{unit === 'C' ? 'F' : 'C'}
        </button>
      </div>
      <p className="description">{description}</p>
      <div className="details">
        <span>Humidity: {humidity}%</span>
        <span>Wind: {windSpeed} m/s</span>
      </div>
    </div>
  );
}
