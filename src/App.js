import React, { useState } from "react";
import "./App.css";

function App() {
  const api = {
    key:
      process.env.REACT_APP_WEATHER_API_KEY ||
      "3ee32176fbc4070662893138e0e9dea6",
    base:
      process.env.REACT_APP_WEATHER_API_BASE ||
      "https://api.openweathermap.org/data/2.5/",
  };

  const [query, setQuery] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const search = async () => {
    if (!query) return;
    setLoading(true);
    setError(null);
    try {
      const url = `${api.base}weather?q=${encodeURIComponent(
        query
      )}&lang=pt_br&units=metric&APPID=${api.key}`;
      const res = await fetch(url);
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(
          (body && body.message) || `Erro na requisição: ${res.status}`
        );
      }
      const data = await res.json();
      setWeather(data);
      setQuery("");
    } catch (err) {
      setWeather(null);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      search();
    }
  };

  const appClassName = () => {
    if (!weather || !weather.main) return "app cold";
    const temp = weather.main.temp;
    return temp > 15 ? "app hot" : "app cold";
  };

  const getIconUrl = (icon) =>
    icon ? `http://openweathermap.org/img/wn/${icon}@2x.png` : null;

  return (
    <div className={appClassName()}>
      <main>
        <div className="search-box">
          <input
            type="text"
            className="search-bar"
            placeholder="Digite o nome da cidade..."
            onChange={(e) => setQuery(e.target.value)}
            value={query}
            onKeyPress={handleKeyPress}
          />
          <button
            className="search-button"
            onClick={search}
            disabled={loading}
          >
            {loading ? "Buscando..." : "Buscar"}
          </button>
        </div>

        {error && <div className="message error">Erro: {error}</div>}

        {weather && weather.main && (
          <div className="location-box">
            <div className="location">
              {weather.name}, {weather.sys && weather.sys.country}
            </div>

            <div className="weather-box">
              <div className="temp">{Math.round(weather.main.temp)}°C</div>

              <div className="description-and-icon">
                <div className="weather-description">
                  {weather.weather && weather.weather[0] && weather.weather[0].description}
                </div>
                {weather.weather && weather.weather[0] && (
                  <img
                    src={getIconUrl(weather.weather[0].icon)}
                    alt={weather.weather[0].description}
                    className="weather-icon"
                  />
                )}
              </div>

              <div className="details">
                <div>Umidade: {weather.main.humidity}%</div>
                <div>Vento: {weather.wind && weather.wind.speed} m/s</div>
              </div>
            </div>
          </div>
        )}

        {!weather && !error && (
          <div className="message info">
            Pesquise por uma cidade para ver o clima.
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
