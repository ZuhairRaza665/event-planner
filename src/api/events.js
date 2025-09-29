import api from './api';

export const getEvents = async ({ category = '', search = '', page = 1, limit = 10, sortBy = 'date', order = 'asc' } = {}) => {
  const params = { category, search, page, limit, sortBy, order };
  const res = await api.get('/events', { params });
  const payload = res.data || {};
  const list = payload.data || [];
  const p = payload.pagination || {};
  return {
    data: list,
    meta: {
      total: typeof p.totalItems === 'number' ? p.totalItems : 0,
      page: typeof p.currentPage === 'number' ? p.currentPage : page,
      limit: typeof p.itemsPerPage === 'number' ? p.itemsPerPage : limit,
      pages: typeof p.totalPages === 'number' ? p.totalPages : Math.ceil((p.totalItems || 0) / (p.itemsPerPage || limit || 1))
    }
  };
};

export const getEvent = async (id) => {
  const res = await api.get(`/events/${id}`);
  return res.data;
};

export const createEvent = async (payload) => {
  const res = await api.post('/events', payload);
  return res.data;
};

export const updateEvent = async (id, updates) => {
  const res = await api.put(`/events/${id}`, updates);
  return res.data;
};

export const deleteEvent = async (id) => {
  const res = await api.delete(`/events/${id}`);
  return res.data;
};
