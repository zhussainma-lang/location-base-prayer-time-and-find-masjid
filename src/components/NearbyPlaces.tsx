import React, { useEffect, useState } from 'react';
import { MapPin, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';
import { fetchNearbyMosques, MosquePlace } from '../services/aiService';

interface NearbyPlacesProps {
  lat: number;
  lon: number;
}

export const NearbyPlaces: React.FC<NearbyPlacesProps> = ({ lat, lon }) => {
  const [places, setPlaces] = useState<MosquePlace[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPlaces = async () => {
      setLoading(true);
      const data = await fetchNearbyMosques(lat, lon);
      setPlaces(data);
      setLoading(false);
    };
    loadPlaces();
  }, [lat, lon]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <MapPin className="text-brand-olive opacity-20" size={32} />
          <p className="text-sm font-serif italic opacity-40">Searching for nearby mosques...</p>
        </div>
      </div>
    );
  }

  if (places.length === 0) {
    return null; // Don't show anything if no places found
  }

  return (
    <section id="nearby-mosques" className="mt-16">
      <div className="flex items-center gap-3 mb-8">
        <MapPin className="text-brand-olive" size={24} />
        <h2 className="text-2xl font-serif font-bold text-brand-ink">Nearby Mosques</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {places.map((place, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="glass p-6 rounded-3xl group hover:bg-white/60 transition-all border border-white/20"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="bg-brand-olive/10 p-3 rounded-2xl text-brand-olive">
                <MapPin size={20} />
              </div>
              <a 
                href={place.uri} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-brand-olive opacity-40 hover:opacity-100 transition-opacity"
              >
                <ExternalLink size={18} />
              </a>
            </div>
            
            <h3 className="font-serif font-bold text-lg mb-1 group-hover:text-brand-olive transition-colors">
              {place.name}
            </h3>
            <p className="text-sm opacity-60 mb-4 line-clamp-2">
              {place.address || 'View location on Google Maps'}
            </p>
            
            <a 
              href={place.uri} 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand-olive hover:gap-3 transition-all"
            >
              Get Directions
            </a>
          </motion.div>
        ))}
      </div>
    </section>
  );
};
