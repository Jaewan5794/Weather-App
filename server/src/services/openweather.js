import axios from 'axios';

const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';
const FORECAST_URL = 'https://api.openweathermap.org/data/2.5/forecast';
const GEO_URL = 'https://api.openweathermap.org/geo/1.0/direct';

const STATE_ABBREVS = {
  Alabama: 'AL', Alaska: 'AK', Arizona: 'AZ', Arkansas: 'AR', California: 'CA',
  Colorado: 'CO', Connecticut: 'CT', Delaware: 'DE', Florida: 'FL', Georgia: 'GA',
  Hawaii: 'HI', Idaho: 'ID', Illinois: 'IL', Indiana: 'IN', Iowa: 'IA',
  Kansas: 'KS', Kentucky: 'KY', Louisiana: 'LA', Maine: 'ME', Maryland: 'MD',
  Massachusetts: 'MA', Michigan: 'MI', Minnesota: 'MN', Mississippi: 'MS',
  Missouri: 'MO', Montana: 'MT', Nebraska: 'NE', Nevada: 'NV', 'New Hampshire': 'NH',
  'New Jersey': 'NJ', 'New Mexico': 'NM', 'New York': 'NY', 'North Carolina': 'NC',
  'North Dakota': 'ND', Ohio: 'OH', Oklahoma: 'OK', Oregon: 'OR', Pennsylvania: 'PA',
  'Rhode Island': 'RI', 'South Carolina': 'SC', 'South Dakota': 'SD', Tennessee: 'TN',
  Texas: 'TX', Utah: 'UT', Vermont: 'VT', Virginia: 'VA', Washington: 'WA',
  'West Virginia': 'WV', Wisconsin: 'WI', Wyoming: 'WY',
};

const US_STATE_ABBREV_SET = new Set(Object.values(STATE_ABBREVS));

function normalizeQuery(input) {
  const parts = input.split(',').map(p => p.trim());
  if (parts.length === 2 && US_STATE_ABBREV_SET.has(parts[1].toUpperCase())) {
    return `${parts[0]},${parts[1].toUpperCase()},US`;
  }
  return input;
}

async function geocodeCity(city) {
  const response = await axios.get(GEO_URL, {
    params: { q: normalizeQuery(city), limit: 1, appid: process.env.OPENWEATHER_API_KEY },
    validateStatus: null,
  });

  if (response.status === 401) {
    const err = new Error('Invalid API key');
    err.status = 401;
    throw err;
  }

  if (response.status !== 200 || !response.data.length) {
    const err = new Error('City not found');
    err.status = 404;
    throw err;
  }

  const { lat, lon, country, state } = response.data[0];
  const stateAbbrev = country === 'US' && state ? (STATE_ABBREVS[state] || state) : null;
  return { lat, lon, country, state: stateAbbrev };
}

export async function fetchWeatherByCity(city) {
  const { lat, lon, country, state } = await geocodeCity(city);

  const response = await axios.get(BASE_URL, {
    params: { lat, lon, appid: process.env.OPENWEATHER_API_KEY, units: 'metric' },
    validateStatus: null,
  });

  if (response.status === 401) {
    const err = new Error('Invalid API key');
    err.status = 401;
    throw err;
  }

  if (response.status !== 200) {
    const err = new Error('OpenWeatherMap error');
    err.status = 500;
    throw err;
  }

  const d = response.data;
  return {
    city: d.name,
    country,
    state,
    temperature: Math.round(d.main.temp * 10) / 10,
    description: d.weather[0].description,
    humidity: d.main.humidity,
    windSpeed: d.wind.speed,
    iconCode: d.weather[0].icon,
  };
}

const LABEL_MAP = {
  Clear: 'Sunny',
  Clouds: 'Cloudy',
  Rain: 'Rainy',
  Drizzle: 'Rainy',
  Thunderstorm: 'Rainy',
  Snow: 'Snowy',
};

export async function fetchForecastByCity(city) {
  const { lat, lon } = await geocodeCity(city);

  const response = await axios.get(FORECAST_URL, {
    params: { lat, lon, appid: process.env.OPENWEATHER_API_KEY, units: 'metric' },
    validateStatus: null,
  });

  if (response.status === 404) {
    const err = new Error('City not found');
    err.status = 404;
    throw err;
  }

  if (response.status === 401) {
    const err = new Error('Invalid API key');
    err.status = 401;
    throw err;
  }

  if (response.status !== 200) {
    const err = new Error('OpenWeatherMap error');
    err.status = 500;
    throw err;
  }

  const list = response.data.list;

  const byDate = {};
  for (const entry of list) {
    const date = entry.dt_txt.slice(0, 10);
    if (!byDate[date]) byDate[date] = [];
    byDate[date].push(entry);
  }

  const today = Object.keys(byDate).sort()[0];
  const futureDates = Object.keys(byDate).sort().filter(d => d !== today).slice(0, 3);

  return futureDates.map(date => {
    const entries = byDate[date];

    const high = Math.round(Math.max(...entries.map(e => e.main.temp_max)) * 10) / 10;
    const low = Math.round(Math.min(...entries.map(e => e.main.temp_min)) * 10) / 10;

    const midday = entries.reduce((best, e) => {
      const hour = parseInt(e.dt_txt.slice(11, 13), 10);
      return Math.abs(hour - 12) < Math.abs(parseInt(best.dt_txt.slice(11, 13), 10) - 12) ? e : best;
    }, entries[0]);

    const weatherMain = midday.weather[0].main;
    const iconCode = midday.weather[0].icon;
    const label = LABEL_MAP[weatherMain] || 'Cloudy';

    const dayName = new Date(date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long' });

    return { date, dayName, label, iconCode, high, low };
  });
}
