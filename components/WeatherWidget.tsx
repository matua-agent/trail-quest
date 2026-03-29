'use client';

import { useEffect, useState } from 'react';

interface WeatherDay {
  date: string;
  tempMax: number;
  tempMin: number;
  precipitation: number;
  windspeed: number;
  weathercode: number;
}

function getWeatherEmoji(code: number): string {
  if (code === 0) return '☀️';
  if (code <= 2) return '🌤';
  if (code <= 3) return '⛅';
  if (code <= 48) return '🌫';
  if (code <= 55) return '🌦';
  if (code <= 67) return '🌧';
  if (code <= 77) return '❄️';
  if (code <= 82) return '🌧';
  if (code <= 86) return '❄️';
  if (code <= 99) return '⛈';
  return '🌡';
}

interface Props {
  lat: number;
  lng: number;
}

export default function WeatherWidget({ lat, lng }: Props) {
  const [weather, setWeather] = useState<WeatherDay[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const res = await fetch(`/api/weather?lat=${lat}&lng=${lng}`);
        const data = await res.json();

        if (data.daily) {
          const days: WeatherDay[] = data.daily.time.map((date: string, i: number) => ({
            date,
            tempMax: Math.round(data.daily.temperature_2m_max[i]),
            tempMin: Math.round(data.daily.temperature_2m_min[i]),
            precipitation: data.daily.precipitation_sum[i] || 0,
            windspeed: Math.round(data.daily.windspeed_10m_max[i]),
            weathercode: data.daily.weathercode[i],
          }));
          setWeather(days);
        }
      } catch {
        setError('Failed to load weather');
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [lat, lng]);

  if (loading) return <div className="text-gray-400 text-sm">Loading weather...</div>;
  if (error) return <div className="text-gray-400 text-sm">{error}</div>;
  if (!weather) return null;

  return (
    <div className="grid grid-cols-7 gap-2">
      {weather.map(day => {
        const date = new Date(day.date);
        const dayName = date.toLocaleDateString('en', { weekday: 'short' });
        return (
          <div key={day.date} className="text-center">
            <div className="text-gray-400 text-xs mb-1">{dayName}</div>
            <div className="text-2xl mb-1">{getWeatherEmoji(day.weathercode)}</div>
            <div className="text-white text-xs font-medium">{day.tempMax}°</div>
            <div className="text-gray-400 text-xs">{day.tempMin}°</div>
            {day.precipitation > 0 && (
              <div className="text-blue-400 text-xs">{day.precipitation.toFixed(1)}mm</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
