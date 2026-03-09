import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';

export const Clock: React.FC = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="text-center">
      <h1 className="text-6xl md:text-8xl font-serif font-light tracking-tight mb-2">
        {format(time, 'HH:mm')}
        <span className="text-2xl md:text-3xl ml-2 opacity-50">{format(time, 'ss')}</span>
      </h1>
      <p className="text-lg md:text-xl font-serif italic opacity-70">
        {format(time, 'EEEE, do MMMM yyyy')}
      </p>
    </div>
  );
};
