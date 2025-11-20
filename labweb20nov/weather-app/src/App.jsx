import { useState } from 'react';
import { Cloud, CloudRain, Sun, CloudSnow, Wind, Droplets, Eye, Gauge, Thermometer } from 'lucide-react';

function App() {
  const [city, setCity] = useState('');
  const [days, setDays] = useState(5);
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // API Key WeatherAPI.com Anda
  const API_KEY = '74b549feb0d5483c9e863902252011';

  const getWeatherIcon = (condition) => {
    const iconMap = {
      'sunny': <Sun className="w-12 h-12 text-yellow-400" />,
      'clear': <Sun className="w-12 h-12 text-yellow-400" />,
      'partly cloudy': <Cloud className="w-12 h-12 text-gray-400" />,
      'cloudy': <Cloud className="w-12 h-12 text-gray-500" />,
      'overcast': <Cloud className="w-12 h-12 text-gray-600" />,
      'mist': <Cloud className="w-12 h-12 text-gray-300" />,
      'fog': <Cloud className="w-12 h-12 text-gray-300" />,
      'rain': <CloudRain className="w-12 h-12 text-blue-400" />,
      'drizzle': <CloudRain className="w-12 h-12 text-blue-300" />,
      'thunder': <CloudRain className="w-12 h-12 text-purple-500" />,
      'snow': <CloudSnow className="w-12 h-12 text-blue-200" />,
      'sleet': <CloudSnow className="w-12 h-12 text-blue-300" />,
    };

    const conditionLower = condition.toLowerCase();
    for (const [key, icon] of Object.entries(iconMap)) {
      if (conditionLower.includes(key)) return icon;
    }
    return <Cloud className="w-12 h-12 text-gray-400" />;
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('id-ID', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const formatTime = (timeStr) => {
    return timeStr;
  };

  const getWeather = async (cityName = city) => {
    if (!cityName.trim()) {
      setError('Silakan masukkan nama kota');
      return;
    }

    if (days < 1 || days > 14) {
      setError('⚠️ Jumlah hari harus antara 1 dan 14');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // WeatherAPI.com Forecast API (current + forecast)
      const url = `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${encodeURIComponent(
        cityName
      )}&days=${days}&aqi=yes&lang=id`;
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('City not found');
      }
      
      const data = await response.json();

      setWeather(data.current);
      setForecast(data.forecast.forecastday);

      // Add to history (avoid duplicates)
      if (!history.includes(cityName)) {
        setHistory((prev) => [cityName, ...prev.slice(0, 9)]); // Max 10 history
      }
      
      setCity('');
    } catch (err) {
      setError('❌ Kota tidak ditemukan. Silakan coba lagi dengan nama kota yang benar.');
      setWeather(null);
      setForecast([]);
    } finally {
      setLoading(false);
    }
  };

  const handleHistoryClick = (cityName) => {
    setCity(cityName);
    getWeather(cityName);
  };

  const handleDaysChange = (e) => {
    const value = e.target.value;
    
    if (value === '') {
      setDays('');
      return;
    }
    
    const numValue = parseInt(value);
    
    if (numValue < 1) {
      setDays(1);
      setError('⚠️ Jumlah hari minimum adalah 1');
    } else if (numValue > 14) {
      setDays(14);
      setError('⚠️ Jumlah hari maksimum adalah 14');
    } else {
      setDays(numValue);
      setError('');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-white text-center mb-8 drop-shadow-lg">
          🌤️ Aplikasi Ramalan Cuaca
        </h1>

        {/* Input Section */}
        <div className="bg-white rounded-2xl shadow-2xl p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <input
              type="text"
              placeholder="Masukkan nama kota (contoh: Jakarta, London, Tokyo)..."
              value={city}
              onChange={(e) => setCity(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && getWeather()}
              className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800"
            />

            <div className="flex items-center gap-2">
              <label className="text-gray-700 font-medium whitespace-nowrap">Jumlah Hari:</label>
              <input
                type="number"
                min="1"
                max="14"
                value={days}
                onChange={handleDaysChange}
                className="w-20 px-3 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800 font-semibold"
              />
            </div>

            <button
              onClick={() => getWeather()}
              disabled={loading}
              className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed shadow-lg"
            >
              {loading ? '⏳ Loading...' : '🔍 Cari Cuaca'}
            </button>
          </div>

          {error && (
            <div className="mt-4 p-3 bg-red-100 border-l-4 border-red-500 text-red-700 rounded">
              {error}
            </div>
          )}

          <p className="mt-3 text-sm text-gray-600">
            💡 Masukkan jumlah hari antara <strong>1-14</strong> untuk melihat ramalan cuaca
          </p>
        </div>

        {/* Current Weather */}
        {weather && (
          <div className="bg-white rounded-2xl shadow-2xl p-6 mb-6">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">
              📍 Cuaca Saat Ini
            </h2>
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-6">
                {getWeatherIcon(weather.condition.text)}
                <div>
                  <p className="text-5xl font-bold text-gray-800">{Math.round(weather.temp_c)}°C</p>
                  <p className="text-xl text-gray-600 capitalize">{weather.condition.text}</p>
                  <p className="text-sm text-gray-500 mt-1">Terasa seperti {Math.round(weather.feelslike_c)}°C</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm w-full md:w-auto">
                <div className="flex items-center gap-2 bg-blue-50 p-3 rounded-lg">
                  <Droplets className="w-5 h-5 text-blue-500" />
                  <div>
                    <p className="text-gray-500 text-xs">Kelembaban</p>
                    <p className="font-semibold text-gray-800">{weather.humidity}%</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-gray-50 p-3 rounded-lg">
                  <Wind className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="text-gray-500 text-xs">Angin</p>
                    <p className="font-semibold text-gray-800">{weather.wind_kph} km/h</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-purple-50 p-3 rounded-lg">
                  <Gauge className="w-5 h-5 text-purple-500" />
                  <div>
                    <p className="text-gray-500 text-xs">Tekanan</p>
                    <p className="font-semibold text-gray-800">{weather.pressure_mb} mb</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-green-50 p-3 rounded-lg">
                  <Eye className="w-5 h-5 text-green-500" />
                  <div>
                    <p className="text-gray-500 text-xs">Jarak Pandang</p>
                    <p className="font-semibold text-gray-800">{weather.vis_km} km</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Forecast */}
        {forecast.length > 0 && (
          <div className="bg-white rounded-2xl shadow-2xl p-6 mb-6">
            <h3 className="text-2xl font-bold mb-6 text-gray-800">
              📅 Ramalan {days} Hari Ke Depan
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {forecast.map((day, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-5 border-2 border-blue-200 hover:shadow-xl transition-all hover:scale-105 cursor-pointer"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <p className="font-bold text-gray-800 text-lg">{formatDate(day.date)}</p>
                      <p className="text-sm text-gray-600">{day.date}</p>
                    </div>
                    {getWeatherIcon(day.day.condition.text)}
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-baseline gap-2">
                      <p className="text-4xl font-bold text-gray-800">
                        {Math.round(day.day.avgtemp_c)}°C
                      </p>
                      <p className="text-sm text-gray-600">rata-rata</p>
                    </div>
                    
                    <p className="text-gray-700 capitalize font-medium text-sm">
                      {day.day.condition.text}
                    </p>
                    
                    <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 pt-3 border-t border-blue-300">
                      <div className="flex items-center gap-1">
                        <Thermometer className="w-4 h-4 text-red-500" />
                        <span>Max: <strong>{Math.round(day.day.maxtemp_c)}°C</strong></span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Thermometer className="w-4 h-4 text-blue-500" />
                        <span>Min: <strong>{Math.round(day.day.mintemp_c)}°C</strong></span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Droplets className="w-4 h-4 text-blue-500" />
                        <span>Hujan: <strong>{day.day.daily_chance_of_rain}%</strong></span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Wind className="w-4 h-4 text-gray-500" />
                        <span><strong>{day.day.maxwind_kph}</strong> km/h</span>
                      </div>
                    </div>

                    {/* Hourly Preview */}
                    <div className="pt-3 border-t border-blue-300">
                      <p className="text-xs text-gray-500 mb-2 font-semibold">🕐 Preview Per 3 Jam:</p>
                      <div className="grid grid-cols-4 gap-1 text-xs">
                        {day.hour.filter((h, i) => i % 3 === 0).slice(0, 4).map((hour, i) => (
                          <div key={i} className="text-center bg-white rounded p-1">
                            <p className="text-gray-600">{hour.time.split(' ')[1]}</p>
                            <p className="font-bold text-gray-800">{Math.round(hour.temp_c)}°</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* History */}
        {history.length > 0 && (
          <div className="bg-white rounded-2xl shadow-2xl p-6">
            <h3 className="text-2xl font-bold mb-4 text-gray-800">
              📜 Riwayat Pencarian
            </h3>
            <div className="flex flex-wrap gap-2">
              {history.map((item, index) => (
                <button
                  key={index}
                  onClick={() => handleHistoryClick(item)}
                  className="px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-lg font-medium transition-all hover:scale-105 border border-blue-300 shadow-sm"
                >
                  📍 {item}
                </button>
              ))}
            </div>
            <p className="mt-3 text-sm text-gray-600">
              💡 <strong>Klik nama kota</strong> untuk melihat cuacanya lagi
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;