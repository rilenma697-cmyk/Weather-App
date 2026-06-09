import { useState, useEffect } from "react";
import profile from "./assets/image/profile.png";
import notify from "./assets/image/notify.png";


export default function App() {
  const [city, setCity] = useState("Phnom Penh");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
  const BASE = import.meta.env.VITE_API_BASE;

  // ---------------------------
  // FETCH WEATHER
  // ---------------------------
  const fetchWeather = async (cityName = city) => {
    try {
      setLoading(true);
      setError(null);

      // CURRENT WEATHER
      const currentRes = await fetch(
        `${BASE}/weather?q=${cityName}&units=metric&appid=${API_KEY}`
      );

      if (!currentRes.ok) throw new Error("City not found");

      const current = await currentRes.json();

      // FORECAST (5 day / 3 hour)
      const forecastRes = await fetch(
        `${BASE}/forecast?q=${cityName}&units=metric&appid=${API_KEY}`
      );

      if (!forecastRes.ok) throw new Error("Forecast error");

      const forecastData = await forecastRes.json();

      // HOURLY (next 8 slots)
      const hourly = forecastData.list.slice(0, 8);

      // DAILY (group by date)
      const dailyMap = {};
      forecastData.list.forEach((item) => {
        const dateKey = new Date(item.dt * 1000).toDateString();

        if (!dailyMap[dateKey]) {
          dailyMap[dateKey] = item;
        }
      });

      const daily = Object.values(dailyMap).slice(0, 7);

      // SET STATE
      setWeather({
        location: { name: current.name },
        current: {
          temp: current.main.temp,
          feels_like: current.main.feels_like,
          humidity: current.main.humidity,
          wind_speed: current.wind.speed,
          pressure: current.main.pressure,
          visibility: current.visibility,
          weather: current.weather,
        },
        hourly,
        daily,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // LOAD DEFAULT CITY
  useEffect(() => {
    fetchWeather();
  }, []);

  return (
    <div className="min-h-screen bg-slate-100">

      {/* NAVBAR */}
      <nav className="bg-white shadow-sm rounded-2xl mx-4 mt-4">
        <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">

          <h1 className="text-2xl font-bold text-blue-600">
            WeatherNow
          </h1>

          <div className="flex items-center gap-3">
            <input
              type="text"
              placeholder="Search city..."
              className="w-80 px-4 py-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-400"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") fetchWeather(city);
              }}
            />

            <button
              onClick={() => fetchWeather(city)}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-medium"
            >
              Search
            </button>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative cursor-pointer">
              <img src={notify} className="w-7 h-7" />
              <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                2
              </span>
            </div>

            <img
              src={profile}
              className="w-12 h-12 rounded-full object-cover border-2 border-white shadow"
            />
          </div>
        </div>
      </nav>

      {/* CONTENT */}
      <div className="max-w-7xl mx-auto p-6">

        {loading && (
          <p className="text-center text-gray-500 mb-4">
            Loading weather...
          </p>
        )}

        {error && (
          <p className="text-center text-red-500 mb-4">
            {error}
          </p>
        )}

        {/* CURRENT + HERO */}
        <div className="grid lg:grid-cols-3 gap-6">

          <div className="bg-white rounded-3xl p-6 shadow">
            <h2 className="text-gray-500">
              {weather?.location?.name}
            </h2>

            <h1 className="text-7xl font-bold mt-4">
              {weather?.current?.temp ? Math.round(weather.current.temp) : "--"}°
            </h1>

            <p className="text-xl mt-3">
              {weather?.current?.weather?.[0]?.description}
            </p>

            <p className="text-gray-400">
              Feels like {weather?.current?.feels_like ? Math.round(weather.current.feels_like) : "--"}°
            </p>
          </div>

          <div className="lg:col-span-2 bg-gradient-to-r from-blue-400 to-blue-600 rounded-3xl p-8 text-white">
            <h2 className="text-3xl font-bold">
              Today's Weather
            </h2>
            <p className="mt-2">
              Stay updated with real-time weather forecast
            </p>
          </div>

        </div>

        {/* STATS */}
        <div className="grid md:grid-cols-4 gap-6 mt-6">

          <div className="bg-white rounded-3xl p-6 shadow">
            <h3>Humidity</h3>
            <p className="text-4xl font-bold mt-3">
              {weather?.current?.humidity ?? "--"}%
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow">
            <h3>Wind Speed</h3>
            <p className="text-4xl font-bold mt-3">
              {weather?.current?.wind_speed ?? "--"} m/s
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow">
            <h3>Pressure</h3>
            <p className="text-4xl font-bold mt-3">
              {weather?.current?.pressure ?? "--"} hPa
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow">
            <h3>Visibility</h3>
            <p className="text-4xl font-bold mt-3">
              {weather?.current?.visibility
                ? (weather.current.visibility / 1000).toFixed(1)
                : "--"} km
            </p>
          </div>

        </div>

        {/* HOURLY */}
        <div className="bg-white rounded-3xl p-6 shadow mt-6">
          <h2 className="text-2xl font-bold mb-4">
            Hourly Forecast
          </h2>

          <div className="flex gap-4 overflow-x-auto">

            {weather?.hourly?.map((item, i) => {
              const hour = new Date(item.dt * 1000).getHours();
              const main = item.weather?.[0]?.main;

              return (
                <div key={i} className="min-w-[120px] bg-slate-100 rounded-2xl p-4 text-center">
                  <p>{hour}:00</p>
                  <p className="text-3xl mt-2">
                    {main === "Rain" ? "🌧️" : main === "Clear" ? "☀️" : "⛅"}
                  </p>
                  <p className="font-bold mt-2">
                    {Math.round(item.main.temp)}°
                  </p>
                </div>
              );
            })}

          </div>
        </div>

        {/* DAILY */}
        <div className="bg-white rounded-3xl p-6 shadow mt-6">
          <h2 className="text-2xl font-bold mb-4">
            7-Day Forecast
          </h2>

          <div className="grid md:grid-cols-7 gap-4">

            {weather?.daily?.map((item, i) => {
              const day = new Date(item.dt * 1000).toLocaleDateString("en-US", {
                weekday: "short",
              });

              const main = item.weather?.[0]?.main;

              return (
                <div key={i} className="bg-slate-100 rounded-2xl p-4 text-center">
                  <h3>{day}</h3>
                  <p className="text-3xl my-2">
                    {main === "Rain" ? "🌧️" : main === "Clear" ? "☀️" : "⛅"}
                  </p>
                  <p className="font-bold">
                    {Math.round(item.main.temp)}°
                  </p>
                </div>
              );
            })}

          </div>
        </div>

      </div>
    </div>
  );
}