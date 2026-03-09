import { PrayerData, QiblaData } from '../types';

export async function fetchPrayerTimes(lat: number, lon: number): Promise<PrayerData> {
  const response = await fetch(
    `https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lon}&method=2`
  );
  if (!response.ok) {
    throw new Error('Failed to fetch prayer times');
  }
  const json = await response.json();
  return json.data;
}

export async function fetchQibla(lat: number, lon: number): Promise<number> {
  const response = await fetch(
    `https://api.aladhan.com/v1/qibla/${lat}/${lon}`
  );
  if (!response.ok) {
    throw new Error('Failed to fetch Qibla direction');
  }
  const json = await response.json();
  return json.data.direction;
}

export async function getCityName(lat: number, lon: number): Promise<string> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
    );
    if (!response.ok) return 'Unknown Location';
    const data = await response.json();
    return data.address.city || data.address.town || data.address.village || data.address.suburb || 'Unknown Location';
  } catch (e) {
    return 'Unknown Location';
  }
}

export async function searchLocation(query: string): Promise<{ lat: number; lon: number; name: string } | null> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`
    );
    if (!response.ok) return null;
    const data = await response.json();
    if (data && data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lon: parseFloat(data[0].lon),
        name: data[0].display_name.split(',')[0]
      };
    }
    return null;
  } catch (e) {
    return null;
  }
}
