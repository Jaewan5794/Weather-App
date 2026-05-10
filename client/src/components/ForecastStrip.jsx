import WeatherIcon from './WeatherIcon.jsx';

function toF(c) {
  return Math.round((c * 9 / 5 + 32) * 10) / 10;
}

export default function ForecastStrip({ forecast, unit }) {
  return (
    <div className="forecast-strip">
      {forecast.map(day => {
        const high = unit === 'F' ? toF(day.high) : day.high;
        const low = unit === 'F' ? toF(day.low) : day.low;
        return (
          <div key={day.date} className="forecast-day">
            <span className="forecast-day-name">{day.dayName}</span>
            <WeatherIcon iconCode={day.iconCode} description={day.label} />
            <span className="forecast-label">{day.label}</span>
            <span className="forecast-high">{high}°{unit}</span>
            <span className="forecast-low">{low}°{unit}</span>
          </div>
        );
      })}
    </div>
  );
}
