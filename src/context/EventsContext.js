import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { getEvents, createEvent as apiCreate, updateEvent as apiUpdate, deleteEvent as apiDelete } from '../api/events';

const CACHE_TTL_MS = 60 * 1000;

const EventsContext = createContext(null);

export const EventsProvider = ({ children }) => {
  const cacheRef = useRef(new Map());
  const [events, setEvents] = useState([]);
  const [meta, setMeta] = useState({ total: 0, pages: 0, page: 1, limit: 10 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const lastQueryRef = useRef({ category: '', search: '', page: 1, limit: 10 });

  const fetchEvents = useCallback(async (params = {}) => {
    const query = {
      category: params.category || '',
      search: params.search || '',
      page: params.page || 1,
      limit: params.limit || 10,
    };
    lastQueryRef.current = query;
    const key = JSON.stringify(query);

    const now = Date.now();
    const cached = cacheRef.current.get(key);
    if (cached && now - cached.ts < CACHE_TTL_MS) {
      setEvents(cached.data || []);
      setMeta(cached.meta || { total: 0, pages: 0, page: 1, limit: query.limit });
      setError('');
      return { data: cached.data, meta: cached.meta };
    }

    setLoading(true);
    setError('');
    try {
      const res = await getEvents({ ...query, sortBy: 'date', order: 'asc' });
      const data = res?.data || [];
      const sorted = [...data].sort((a, b) => new Date(a.date) - new Date(b.date));
      const meta = res?.meta || { total: 0, pages: 0, page: query.page, limit: query.limit };
      setEvents(sorted);
      setMeta(meta);
      cacheRef.current.set(key, { data: sorted, meta, ts: now });
      return { data: sorted, meta };
    } catch (e) {
      const message = e?.message || 'Failed to load events';
      setError(message);
      setEvents([]);
      setMeta({ total: 0, pages: 0, page: 1, limit: query.limit });
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  const invalidateCache = useCallback(() => {
    cacheRef.current.clear();
  }, []);

  const refetchLast = useCallback(async () => {
    const q = lastQueryRef.current;
    return fetchEvents(q);
  }, [fetchEvents]);

  const createEvent = useCallback(async (payload) => {
    const created = await apiCreate(payload);
    invalidateCache();
    await refetchLast();
    return created;
  }, [invalidateCache, refetchLast]);

  const updateEvent = useCallback(async (id, updates) => {
    const updated = await apiUpdate(id, updates);
    invalidateCache();
    await refetchLast();
    return updated;
  }, [invalidateCache, refetchLast]);

  const deleteEvent = useCallback(async (id) => {
    const res = await apiDelete(id);
    invalidateCache();
    await refetchLast();
    return res;
  }, [invalidateCache, refetchLast]);

  const value = useMemo(() => ({
    events,
    meta,
    loading,
    error,
    fetchEvents,
    createEvent,
    updateEvent,
    deleteEvent,
  }), [events, meta, loading, error, fetchEvents, createEvent, updateEvent, deleteEvent]);

  return (
    <EventsContext.Provider value={value}>
      {children}
    </EventsContext.Provider>
  );
};

export const useEvents = () => {
  const ctx = useContext(EventsContext);
  if (!ctx) throw new Error('useEvents must be used within EventsProvider');
  return ctx;
};
