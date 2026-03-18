import { useState } from "react";
import "./WeatherApp.css";

// ── Image & icon helpers — driven by weather description + temperature ─────────
const WEATHER_IMAGES = {
  thunderstorm: {
    url: "https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?w=600&auto=format&fit=crop&q=60",
    emoji: "⛈️",
    label: "Thunderstorm",
  },
  rain: {
    url: "https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?w=600&auto=format&fit=crop&q=60",
    emoji: "🌧️",
    label: "Rainy",
  },
  snow: {
    url: "https://images.unsplash.com/photo-1547754980-3df97fed72a8?w=600&auto=format&fit=crop&q=60",
    emoji: "❄️",
    label: "Snowy",
  },
  fog: {
    url: "https://images.unsplash.com/photo-1487621167305-5d248087c724?w=600&auto=format&fit=crop&q=60",
    emoji: "🌫️",
    label: "Foggy",
  },
  extreme_hot: {
    url: "https://images.unsplash.com/photo-1504370805625-d32c54b16100?w=600&auto=format&fit=crop&q=60",
    emoji: "🌡️",
    label: "Extreme Heat",
  },
  hot: {
    url: "https://images.unsplash.com/photo-1561553543-e4c7b608b98d?w=600&auto=format&fit=crop&q=60",
    emoji: "☀️",
    label: "Sunny",
  },
  cloudy: {
    url: "https://images.unsplash.com/photo-1535557597501-0fee0a500c57?w=600&auto=format&fit=crop&q=60",
    emoji: "⛅",
    label: "Cloudy",
  },
  cold: {
    url: "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=600&auto=format&fit=crop&q=60",
    emoji: "🧥",
    label: "Cold",
  },
  freezing: {
    url: "https://images.unsplash.com/photo-1457269449834-928af64c684d?w=600&auto=format&fit=crop&q=60",
    emoji: "🥶",
    label: "Freezing",
  },
};

function getWeatherProfile(temp, weatherDesc) {
  const desc = (weatherDesc || "").toLowerCase();
  if (desc.includes("thunder") || desc.includes("storm"))
    return WEATHER_IMAGES.thunderstorm;
  if (desc.includes("drizzle") || desc.includes("rain") || desc.includes("shower"))
    return WEATHER_IMAGES.rain;
  if (desc.includes("snow") || desc.includes("sleet") || desc.includes("blizzard"))
    return WEATHER_IMAGES.snow;
  if (desc.includes("mist") || desc.includes("fog") || desc.includes("haze") || desc.includes("smoke"))
    return WEATHER_IMAGES.fog;
  if (temp >= 38) return WEATHER_IMAGES.extreme_hot;
  if (temp >= 15) return WEATHER_IMAGES.hot;
  if (temp >= 10) return WEATHER_IMAGES.cloudy;
  if (temp >= 0)  return WEATHER_IMAGES.cold;
  return WEATHER_IMAGES.freezing;
}

// ── API ───────────────────────────────────────────────────────────────────────
const API_URL = "https://api.openweathermap.org/data/2.5/weather";
const API_KEY = import.meta.env.VITE_API_KEY;

async function fetchWeather(city) {
  const res = await fetch(`${API_URL}?q=${city}&appid=${API_KEY}&units=metric`);
  if (!res.ok) throw new Error("City not found");
  const j = await res.json();
  return {
    city: j.name,
    temp: j.main.temp,
    tempMin: j.main.temp_min,
    tempMax: j.main.temp_max,
    humidity: j.main.humidity,
    feelsLike: j.main.feels_like,
    weather: j.weather[0].description,
  };
}

// ── SearchBox ─────────────────────────────────────────────────────────────────
function SearchBox({ updateInfo, setLoading }) {
  const [city, setCity] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!city.trim()) return;
    setError(false);
    setBusy(true);
    setLoading(true);
    try {
      const info = await fetchWeather(city.trim());
      updateInfo(info);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
      setLoading(false);
      setCity("");
    }
  };

  return (
    <>
      <form className="wa-search" onSubmit={handleSubmit}>
        <input
          className="wa-input"
          placeholder="Enter city name…"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          required
        />
        <button className="wa-btn" type="submit" disabled={busy}>
          {busy ? "…" : "Search"}
        </button>
      </form>
      {error && <p className="wa-error">⚠ No such city found in our database.</p>}
    </>
  );
}

// ── InfoBox ───────────────────────────────────────────────────────────────────
function InfoBox({ info }) {
  const profile = getWeatherProfile(info.temp, info.weather);
  return (
    <div className="wa-panel">
      <img className="wa-banner" src={profile.url} alt={profile.label} />
      <div className="wa-body">
        <div className="wa-city-row">
          <div className="wa-city">{info.city}</div>
          <span className="wa-icon">{profile.emoji}</span>
        </div>
        <div className="wa-desc">{info.weather}</div>
        <div className="wa-temp-big">
          {Math.round(info.temp)}<sup>°C</sup>
        </div>
        <div className="wa-feels">Feels like {Math.round(info.feelsLike)}°C</div>
        <div className="wa-grid">
          <div className="wa-stat">
            <div className="wa-stat-label">Humidity</div>
            <div className="wa-stat-value">{info.humidity}<span className="wa-stat-unit">%</span></div>
          </div>
          <div className="wa-stat">
            <div className="wa-stat-label">Min</div>
            <div className="wa-stat-value">{Math.round(info.tempMin)}<span className="wa-stat-unit">°C</span></div>
          </div>
          <div className="wa-stat">
            <div className="wa-stat-label">Max</div>
            <div className="wa-stat-value">{Math.round(info.tempMax)}<span className="wa-stat-unit">°C</span></div>
          </div>
        </div>
        <hr className="wa-divider" />
        <div className="wa-minmax">
          <span>↓ Low {Math.round(info.tempMin)}°C</span>
          <span>High {Math.round(info.tempMax)}°C ↑</span>
        </div>
      </div>
    </div>
  );
}

// ── WeatherApp (root) ─────────────────────────────────────────────────────────
export default function WeatherApp() {
  const [weatherInfo, setWeatherInfo] = useState({
    city: "Delhi",
    temp: 25.05,
    tempMin: 23.33,
    tempMax: 26.67,
    humidity: 78,
    feelsLike: 24.84,
    weather: "scattered clouds",
  });
  const [loading, setLoading] = useState(false);

  return (
    <div className="wa-root">
      <div className="wa-card">
        <div className="wa-header">
          <div className="wa-eyebrow">Real-time forecast</div>
          <h1 className="wa-title">Weather <span>App</span></h1>
        </div>
        <SearchBox updateInfo={setWeatherInfo} setLoading={setLoading} />
        {loading ? (
          <div className="wa-loading">
            <span className="wa-pulse" />fetching data…
          </div>
        ) : (
          <InfoBox info={weatherInfo} />
        )}
      </div>
    </div>
  );
}
