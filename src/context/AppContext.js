import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEYS = {
  theme: 'eventPlannerTheme',
  events: 'eventPlannerEvents',
};

const AppContext = createContext(null);

const seedDemoEvents = () => {
  const now = Date.now();
  return [
    {
      _id: String(now - 50000),
      title: 'Team Sync Meeting',
      description: 'Weekly sync with the product team to review progress and blockers.',
      category: 'work',
      date: new Date(now + 86400000).toISOString(),
      location: 'Zoom',
    },
    {
      _id: String(now - 40000),
      title: 'Gym Session',
      description: 'Strength training and cardio.',
      category: 'personal',
      date: new Date(now + 2 * 86400000).toISOString(),
      location: 'Downtown Gym',
    },
    {
      _id: String(now - 30000),
      title: 'Project Kickoff',
      description: 'Kickoff meeting with stakeholders for Q4 initiative.',
      category: 'work',
      date: new Date(now + 3 * 86400000).toISOString(),
      location: 'Office - Room 12B',
    },
    {
      _id: String(now - 20000),
      title: 'Family Dinner',
      description: 'Dinner at home with family. Bring dessert.',
      category: 'personal',
      date: new Date(now + 4 * 86400000).toISOString(),
      location: 'Home',
    },
    {
      _id: String(now - 10000),
      title: 'Grocery Shopping',
      description: 'Buy weekly groceries and household items.',
      category: 'other',
      date: new Date(now + 5 * 86400000).toISOString(),
      location: 'Local Market',
    },
  ];
};

export const AppProvider = ({ children }) => {
  const [theme, setTheme] = useState('light');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [allEvents, setAllEvents] = useState([]);
  useEffect(() => {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
    if (savedTheme) {
      setTheme(savedTheme);
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setTheme(prefersDark ? 'dark' : 'light');
    }

    const savedEvents = localStorage.getItem(STORAGE_KEYS.events);
    if (savedEvents) {
      try {
        const parsed = JSON.parse(savedEvents);
        if (Array.isArray(parsed)) setAllEvents(parsed);
      } catch (e) {
        setAllEvents(seedDemoEvents());
      }
    } else {
      setAllEvents(seedDemoEvents());
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.events, JSON.stringify(allEvents));
  }, [allEvents]);
  const toggleTheme = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      const newTheme = theme === 'light' ? 'dark' : 'light';
      setTheme(newTheme);
      localStorage.setItem(STORAGE_KEYS.theme, newTheme);
      setIsTransitioning(false);
    }, 150);
  };
  const queryEvents = async ({ category = '', search = '', page = 1, limit = 10 } = {}) => {
    const term = search.trim().toLowerCase();
    let filtered = [...allEvents];

    if (category) {
      filtered = filtered.filter((e) => e.category === category);
    }
    if (term) {
      filtered = filtered.filter((e) =>
        e.title.toLowerCase().includes(term) ||
        (e.description || '').toLowerCase().includes(term) ||
        (e.location || '').toLowerCase().includes(term)
      );
    }

    filtered.sort((a, b) => new Date(a.date) - new Date(b.date));

    const total = filtered.length;
    const pages = Math.max(1, Math.ceil(total / limit));
    const currentPage = Math.min(Math.max(1, page), pages);
    const start = (currentPage - 1) * limit;
    const end = start + limit;
    const data = filtered.slice(start, end);

    await new Promise((r) => setTimeout(r, 150));

    return {
      data,
      meta: { total, page: currentPage, limit, pages },
    };
  };

  const createEvent = async (payload) => {
    const newEvent = {
      _id: String(Date.now()),
      title: payload.title || 'Untitled',
      description: payload.description || '',
      category: payload.category || 'other',
      date: payload.date || new Date().toISOString(),
      location: payload.location || '',
    };
    setAllEvents((prev) => [newEvent, ...prev]);
    await new Promise((r) => setTimeout(r, 150));
    return newEvent;
  };

  const updateEvent = async (id, updates) => {
    let updated = null;
    setAllEvents((prev) => {
      const next = prev.map((e) => {
        if (e._id === id) {
          updated = { ...e, ...updates };
          return updated;
        }
        return e;
      });
      return next;
    });
    await new Promise((r) => setTimeout(r, 150));
    return updated;
  };

  const deleteEvent = async (id) => {
    setAllEvents((prev) => prev.filter((e) => e._id !== id));
    await new Promise((r) => setTimeout(r, 150));
    return { message: 'Deleted' };
  };

  const value = useMemo(
    () => ({
      theme,
      toggleTheme,
      isTransitioning,
      queryEvents,
      createEvent,
      updateEvent,
      deleteEvent,
    }),
    [theme, isTransitioning, allEvents]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
