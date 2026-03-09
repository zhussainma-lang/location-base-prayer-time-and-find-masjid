import React, { useState, useEffect, useMemo } from 'react';
import { 
  Sunrise, 
  Sun, 
  SunMedium, 
  SunDim, 
  Sunset, 
  Moon, 
  MapPin, 
  RefreshCw, 
  AlertCircle,
  Compass
} from 'lucide-react';
import { format, parse, isAfter, addDays, differenceInSeconds } from 'date-fns';
import { motion } from 'motion/react';

import { Clock } from './components/Clock';
import { PrayerCard } from './components/PrayerCard';
import { NearbyPlaces } from './components/NearbyPlaces';
import { fetchPrayerTimes, getCityName, fetchQibla, searchLocation } from './services/prayerService';
import { PrayerData } from './types';

const PRAYER_ICONS = {
  Fajr: Sunrise,
  Sunrise: Sun,
  Dhuhr: SunMedium,
  Asr: SunDim,
  Maghrib: Sunset,
  Isha: Moon,
};

export default function App() {
  const [prayerData, setPrayerData] = useState<PrayerData | null>(null);
  const [cityName, setCityName] = useState<string>('');
  const [qibla, setQibla] = useState<number | null>(null);
  const [currentLocation, setCurrentLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Get user location and data
  const loadData = async (lat?: number, lon?: number) => {
    setLoading(true);
    setError(null);
    
    if (lat !== undefined && lon !== undefined) {
      try {
        const [data, city, qiblaDir] = await Promise.all([
          fetchPrayerTimes(lat, lon),
          getCityName(lat, lon),
          fetchQibla(lat, lon)
        ]);
        setPrayerData(data);
        setCityName(city);
        setQibla(qiblaDir);
        setCurrentLocation({ lat, lon });
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch prayer data. Please check your internet connection.');
        setLoading(false);
      }
      return;
    }

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const [data, city, qiblaDir] = await Promise.all([
            fetchPrayerTimes(latitude, longitude),
            getCityName(latitude, longitude),
            fetchQibla(latitude, longitude)
          ]);
          setPrayerData(data);
          setCityName(city);
          setQibla(qiblaDir);
          setCurrentLocation({ lat: latitude, lon: longitude });
          setLoading(false);
        } catch (err) {
          setError('Failed to fetch prayer data. Please check your internet connection.');
          setLoading(false);
        }
      },
      (err) => {
        setError('Please enable location access to see prayer times for your area.');
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  useEffect(() => {
    loadData();
  }, []);

  const prayerSchedule = useMemo(() => {
    if (!prayerData) return [];
    
    const timings = prayerData.timings;
    return [
      { name: 'Fajr', time: timings.Fajr },
      { name: 'Sunrise', time: timings.Sunrise },
      { name: 'Dhuhr', time: timings.Dhuhr },
      { name: 'Asr', time: timings.Asr },
      { name: 'Maghrib', time: timings.Maghrib },
      { name: 'Isha', time: timings.Isha },
    ];
  }, [prayerData]);

  const currentPrayerName = useMemo(() => {
    if (!prayerSchedule.length) return null;
    const now = currentTime;
    const todayStr = format(now, 'yyyy-MM-dd');
    
    let current = null;
    for (let i = prayerSchedule.length - 1; i >= 0; i--) {
      const prayer = prayerSchedule[i];
      const prayerTime = parse(`${todayStr} ${prayer.time}`, 'yyyy-MM-dd HH:mm', now);
      if (!isAfter(prayerTime, now)) {
        current = prayer.name;
        break;
      }
    }
    return current || 'Isha';
  }, [prayerSchedule, currentTime]);

  const nextPrayerInfo = useMemo(() => {
    if (!prayerSchedule.length) return null;

    const now = currentTime;
    const todayStr = format(now, 'yyyy-MM-dd');
    
    let next = null;
    let minDiff = Infinity;

    for (const prayer of prayerSchedule) {
      const prayerTime = parse(`${todayStr} ${prayer.time}`, 'yyyy-MM-dd HH:mm', now);
      
      if (isAfter(prayerTime, now)) {
        const diff = differenceInSeconds(prayerTime, now);
        if (diff < minDiff) {
          minDiff = diff;
          next = { ...prayer, date: prayerTime };
        }
      }
    }

    // If no prayer left today, next is Fajr tomorrow
    if (!next) {
      const tomorrowStr = format(addDays(now, 1), 'yyyy-MM-dd');
      const fajrTomorrow = parse(`${tomorrowStr} ${prayerSchedule[0].time}`, 'yyyy-MM-dd HH:mm', now);
      next = { ...prayerSchedule[0], date: fajrTomorrow };
    }

    return next;
  }, [prayerSchedule, currentTime]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    const result = await searchLocation(searchQuery);
    if (result) {
      await loadData(result.lat, result.lon);
      setSearchQuery('');
    } else {
      alert('Location not found. Please try a different city name.');
    }
    setIsSearching(false);
  };

  const formatCountdown = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? `${h}h ` : ''}${m}m ${s}s`;
  };

  if (loading) {
    return (
      <div id="loading-screen" className="min-h-screen flex flex-col items-center justify-center gap-4 bg-brand-cream">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <RefreshCw className="text-brand-olive" size={48} />
        </motion.div>
        <p className="font-serif italic text-xl opacity-60">Finding your location...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div id="error-screen" className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-brand-cream">
        <AlertCircle className="text-red-500 mb-4" size={64} />
        <h2 className="text-2xl font-serif font-bold mb-2">Something went wrong</h2>
        <p className="max-w-md opacity-70 mb-6">{error}</p>
        <button 
          id="retry-button"
          onClick={() => loadData()}
          className="bg-brand-olive text-white px-8 py-3 rounded-full font-medium shadow-lg hover:opacity-90 transition-all cursor-pointer"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div id="app-container" className="min-h-screen relative overflow-hidden bg-brand-cream p-4 md:p-8">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-5">
        <div className="absolute top-[-10%] right-[-10%] w-[60%] aspect-square rounded-full bg-brand-olive blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[60%] aspect-square rounded-full bg-brand-olive blur-[120px]" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10 flex flex-col min-h-[calc(100vh-4rem)]">
        {/* Header */}
        <header id="app-header" className="flex flex-col lg:flex-row justify-between items-center gap-6 mb-12">
          <div className="flex flex-col md:flex-row items-center gap-4 w-full lg:w-auto">
            <div className="flex items-center gap-3 bg-white/50 backdrop-blur-sm px-6 py-3 rounded-full border border-white/20 shadow-sm w-full md:w-auto">
              <MapPin className="text-brand-olive shrink-0" size={20} />
              <span className="font-medium tracking-wide truncate max-w-[200px]">{cityName || 'Detecting...'}</span>
            </div>

            <form onSubmit={handleSearch} className="relative w-full md:w-64">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search city..."
                className="w-full bg-white/30 backdrop-blur-sm border border-white/20 rounded-full px-5 py-3 text-sm focus:outline-none focus:bg-white/50 transition-all pr-10"
              />
              <button 
                type="submit" 
                disabled={isSearching}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-olive opacity-50 hover:opacity-100 transition-opacity"
              >
                {isSearching ? <RefreshCw size={18} className="animate-spin" /> : <Sun size={18} />}
              </button>
            </form>
          </div>
          
          <div className="flex items-center gap-6">
            {qibla !== null && (
              <div id="qibla-indicator" className="flex items-center gap-3 bg-white/50 backdrop-blur-sm px-4 py-2 rounded-full border border-white/20 shadow-sm group hover:bg-white/80 transition-all cursor-help" title="Direction to Kaaba">
                <div className="relative">
                  <Compass className="text-brand-olive opacity-40" size={22} />
                  <motion.div 
                    initial={{ rotate: 0 }}
                    animate={{ rotate: qibla }}
                    transition={{ type: 'spring', stiffness: 50 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <div className="w-0.5 h-3 bg-red-500 rounded-full -translate-y-1" />
                  </motion.div>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase tracking-widest font-bold opacity-40 leading-none mb-0.5">Qibla</span>
                  <span className="text-sm font-bold text-brand-olive leading-none">{Math.round(qibla)}°</span>
                </div>
              </div>
            )}
            <div className="text-right hidden md:block">
              <p className="text-xs uppercase tracking-widest opacity-50 font-bold">Hijri Date</p>
              <p className="font-serif text-lg">{prayerData?.date.hijri.day} {prayerData?.date.hijri.month.en} {prayerData?.date.hijri.year}</p>
            </div>
          </div>
        </header>

        {/* Main Clock Section */}
        <section id="clock-section" className="flex-1 flex flex-col items-center justify-center mb-16">
          <Clock />
          
          {nextPrayerInfo && (
            <motion.div 
              id="next-prayer-countdown"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-8 text-center"
            >
              <p className="text-sm uppercase tracking-[0.3em] font-bold opacity-40 mb-2">Next: {nextPrayerInfo.name}</p>
              <div className="bg-brand-olive/10 px-8 py-3 rounded-full border border-brand-olive/20">
                <p className="text-2xl font-serif italic text-brand-olive">
                  in {formatCountdown(differenceInSeconds(nextPrayerInfo.date, currentTime))}
                </p>
              </div>
            </motion.div>
          )}
        </section>

        {/* Prayer Grid */}
        <section id="prayer-grid" className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
          {prayerSchedule.map((prayer) => {
            const prayerTime = parse(
              `${format(currentTime, 'yyyy-MM-dd')} ${prayer.time}`, 
              'yyyy-MM-dd HH:mm', 
              currentTime
            );
            const isNext = nextPrayerInfo?.name === prayer.name;
            const isCurrent = currentPrayerName === prayer.name;
            const isPassed = !isAfter(prayerTime, currentTime) && !isCurrent;

            return (
              <PrayerCard
                key={prayer.name}
                name={prayer.name}
                time={prayer.time}
                icon={PRAYER_ICONS[prayer.name as keyof typeof PRAYER_ICONS]}
                isNext={isNext}
                isCurrent={isCurrent}
                isPassed={isPassed}
              />
            );
          })}
        </section>

        {/* Nearby Places Section */}
        {currentLocation && (
          <NearbyPlaces lat={currentLocation.lat} lon={currentLocation.lon} />
        )}

        {/* Footer */}
        <footer id="app-footer" className="mt-16 pt-8 border-t border-brand-ink/5 flex flex-col md:flex-row justify-between items-center gap-4 text-sm opacity-40 font-medium tracking-wide">
          <p>© {new Date().getFullYear()} Nur Prayer Board</p>
          <div className="flex gap-8">
            <p>Calculation: {prayerData?.meta.method.name}</p>
            <p>Timezone: {prayerData?.meta.timezone}</p>
          </div>
          <button 
            onClick={() => loadData()}
            className="flex items-center gap-2 hover:text-brand-olive transition-colors cursor-pointer group"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'} />
            <span>Refresh Data</span>
          </button>
        </footer>
      </div>
    </div>
  );
}


