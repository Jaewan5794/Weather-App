export default function WeatherIcon({ iconCode, description }) {
  return (
    <img
      className="weather-icon"
      src={`https://openweathermap.org/img/wn/${iconCode}@2x.png`}
      alt={description}
    />
  );
}
