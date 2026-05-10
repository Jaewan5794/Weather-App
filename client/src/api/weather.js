export async function getWeather(city) {
  const res = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to fetch weather');
  }
  return data;
}

export async function getForecast(city) {
  const res = await fetch(`/api/forecast?city=${encodeURIComponent(city)}`);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to fetch forecast');
  }
  return data;
}
