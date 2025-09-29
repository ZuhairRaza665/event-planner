import React, { useState, useEffect, useRef } from "react";
import { useTheme } from "../context/ThemeContext";
import { useEvents } from "../context/EventsContext";
import EventForm from "../components/EventForm";
import DeleteConfirm from "../components/DeleteConfirm";
import EventItem from "../components/EventItem";
import Pagination from "../components/Pagination";
import { EventsGridSkeleton } from "../skeleton/EventItemSkeleton";

const EventListScreen = () => {
  const {
    events,
    meta,
    loading,
    error,
    fetchEvents,
    createEvent,
    updateEvent,
    deleteEvent,
  } = useEvents();
  const { theme, toggleTheme } = useTheme();
  const [showEventForm, setShowEventForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [deletingEvent, setDeletingEvent] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [eventsPerPage] = useState(6);
  const [isLoaded, setIsLoaded] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const searchInputRef = useRef(null);
  const screenRef = useRef(null);
  const eventsGridRef = useRef(null);
  const headerRef = useRef(null);
  const filtersRef = useRef(null);

  useEffect(() => {
    setTimeout(() => setIsLoaded(true), 100);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        await fetchEvents({
          search: debouncedSearch,
          category: filterCategory === "all" ? "" : filterCategory,
          page: currentPage,
          limit: eventsPerPage,
        });
      } catch (_) {}
    })();
  }, [debouncedSearch, filterCategory, currentPage, eventsPerPage]);

  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(searchTerm.trim()), 350);
    return () => clearTimeout(id);
  }, [searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, filterCategory]);

  useEffect(() => {
    const handler = (e) => {
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    const updateHeroHeight = () => {
      const screenEl = screenRef.current;
      const gridEl = eventsGridRef.current;
      if (!screenEl || !gridEl) return;
      const firstCard = gridEl.firstElementChild;
      const screenRect = screenEl.getBoundingClientRect();
      const gridRect = gridEl.getBoundingClientRect();
      const firstCardBottom = firstCard
        ? firstCard.getBoundingClientRect().bottom
        : gridRect.bottom;
      const deepestBottom = Math.max(firstCardBottom, gridRect.bottom);
      const bottomRelative = deepestBottom - screenRect.top;
      const padding = 280;
      const height = Math.max(600, Math.ceil(bottomRelative + padding));
      screenEl.style.setProperty("--hero-height", `${height}px`);
    };

    const rAF = () =>
      requestAnimationFrame(() => requestAnimationFrame(updateHeroHeight));
    rAF();
    window.addEventListener("resize", updateHeroHeight);
    window.addEventListener("load", updateHeroHeight);
    return () => {
      window.removeEventListener("resize", updateHeroHeight);
      window.removeEventListener("load", updateHeroHeight);
    };
  }, [events, loading, theme, debouncedSearch, filterCategory]);

  const handleAddEvent = async (eventData) => {
    setModalLoading(true);
    try {
      await createEvent(eventData);
      setShowEventForm(false);
    } catch (e) {
    } finally {
      setModalLoading(false);
    }
  };

  const handleEditEvent = async (eventData) => {
    if (!editingEvent?._id) return;
    setModalLoading(true);
    try {
      await updateEvent(editingEvent._id, eventData);
      setShowEventForm(false);
      setEditingEvent(null);
      setCurrentPage(1);
    } catch (e) {
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeleteEvent = async () => {
    if (!deletingEvent?._id) return;
    setModalLoading(true);
    try {
      await deleteEvent(deletingEvent._id);
      setShowDeleteConfirm(false);
      setDeletingEvent(null);
    } catch (e) {
    } finally {
      setModalLoading(false);
    }
  };

  const openEditForm = (event) => {
    setEditingEvent(event);
    setShowEventForm(true);
  };

  const openDeleteConfirm = (event) => {
    setDeletingEvent(event);
    setShowDeleteConfirm(true);
  };

  const currentEvents = events;
  const totalPages = (meta && meta.pages) || 0;

  const categories = [
    { value: "all", label: "All Events", icon: "✨", color: "#8B5CF6" },
    { value: "work", label: "Work", icon: "💼", color: "#3B82F6" },
    { value: "personal", label: "Personal", icon: "🏠", color: "#10B981" },
    { value: "other", label: "Other", icon: "📌", color: "#F59E0B" },
  ];

  return (
    <div
      ref={screenRef}
      className={`event-list-screen ${theme === "dark" ? "dark" : "light"} ${
        isLoaded ? "loaded" : ""
      }`}
    >
      <style>{`
/* Enhanced EventListScreen Styles */

/* Base styles with animations */
.event-list-screen {
  min-height: auto;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  opacity: 0;
  transform: translateY(10px);
  position: relative;
  overflow-x: hidden;
  overflow-y: visible; /* ensure no nested vertical scrollbar */
}

.event-list-screen.loaded {
  opacity: 1;
  transform: none;
}

  /* Background patterns */
  .event-list-screen::before {
    content: '';
    position: fixed; /* detach from layout to avoid adding scroll height */
    inset: 0;        /* top:0; right:0; bottom:0; left:0; */
    height: 100vh;
    background: linear-gradient(
      135deg,
      rgba(139, 92, 246, 0.22) 0%,      /* violet stronger */
      rgba(59, 130, 246, 0.14) 52%,     /* blue mid */
      rgba(139, 92, 246, 0.18) 100%     /* violet tail */
    );
    z-index: 0; /* place above element background but below content */
    pointer-events: none; /* never capture input */
  }

/* Light mode */
.event-list-screen.light {
  background: linear-gradient(to bottom, #fafafa 0%, #f3f4f6 100%);
  color: #1f2937;
{{ ... }}
}

/* Dark mode */
.event-list-screen.dark {
  background: linear-gradient(to bottom, #0f0f0f 0%, #1a1a1a 100%);
  color: #f3f4f6;
}

.dark::before {
  background: linear-gradient(
    135deg,
    rgba(139, 92, 246, 0.15) 0%,      /* slightly stronger in dark */
    rgba(59, 130, 246, 0.10) 60%,
    rgba(139, 92, 246, 0.12) 100%
  );
}

/* Header */
.header {
  backdrop-filter: blur(10px);
  padding: 24px 0;
  position: relative;
  animation: slideDown 0.6s ease;
  border-bottom: 1px solid;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.light .header {
  background: linear-gradient(to right, rgba(255,255,255,0.95), rgba(249,250,251,0.95));
  border-bottom-color: rgba(229, 231, 235, 0.6);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.03);
}

.dark .header {
  background: linear-gradient(to right, rgba(31,31,31,0.95), rgba(23,23,23,0.95));
  border-bottom-color: rgba(55, 65, 81, 0.3);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
}

.header-content {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* App title with gradient */
.app-title {
  font-size: 2.75rem;
  font-weight: 800;
  margin: 0;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: -0.02em;
  animation: fadeInScale 0.8s ease;
}

.dark .app-title {
  background: linear-gradient(135deg, #a78bfa 0%, #60a5fa 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

@keyframes fadeInScale {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.header-controls { 
  display: flex; 
  gap: 16px; 
  align-items: center; 
}

/* Theme toggle with smooth animation */
.theme-toggle {
  width: 48px;
  height: 48px;
  border: 2px solid transparent;
  border-radius: 16px;
  font-size: 1.3rem;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.theme-toggle::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle, transparent, transparent);
  transition: background 0.3s ease;
}

.light .theme-toggle { 
  background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%); 
  border-color: #fbbf24;
  color: #78350f;
}

.light .theme-toggle:hover { 
  transform: scale(1.1) rotate(15deg);
  box-shadow: 0 8px 20px rgba(251, 191, 36, 0.3);
}

.dark .theme-toggle { 
  background: linear-gradient(135deg, #312e81 0%, #1e1b4b 100%); 
  border-color: #4c1d95;
  color: #fbbf24;
}

.dark .theme-toggle:hover { 
  transform: scale(1.1) rotate(-15deg);
  box-shadow: 0 8px 20px rgba(139, 92, 246, 0.3);
}

/* Add Event Button with gradient */
.add-event-btn {
  padding: 14px 28px;
  border: none;
  border-radius: 14px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  position: relative;
  overflow: hidden;
  letter-spacing: 0.02em;
}

.add-event-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
  transition: left 0.5s ease;
}

.add-event-btn:hover::before {
  left: 100%;
}

.add-event-btn:hover { 
  transform: translateY(-2px) scale(1.02);
  box-shadow: 0 12px 24px rgba(102, 126, 234, 0.4);
}

.dark .add-event-btn {
  background: linear-gradient(135deg, #0f766e 0%, #115e59 100%);
}

.dark .add-event-btn:hover {
  box-shadow: 0 12px 24px rgba(17, 94, 89, 0.35);
}

/* Filters Section with glassmorphism */
.filters-section {
  max-width: 1280px;
  margin: 32px auto;
  padding: 0 24px;
  animation: fadeInUp 0.7s ease 0.2s both;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.toolbar {
  display: flex;
  gap: 20px;
  align-items: center;
  flex-wrap: wrap;
  width: 100%;
  box-sizing: border-box;
  background: rgba(255,255,255,0.7);
  backdrop-filter: blur(10px);
  padding: 20px;
  border-radius: 20px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.06);
  border: 1px solid rgba(255,255,255,0.2);
}

.toolbar > * {
  min-width: 0;
}

.dark .toolbar {
  background: rgba(31,31,31,0.7);
  box-shadow: 0 8px 32px rgba(0,0,0,0.2);
  border: 1px solid rgba(255,255,255,0.1);
}

.search-container { 
  flex: 1 1 100%;
  max-width: 100%;
  width: 100%;
}

.search-wrapper {
  position: relative;
  width: 100%;
  overflow: hidden;
}

.search-input {
  width: 100%;
  padding: 14px 48px;
  border: 2px solid transparent;
  border-radius: 16px;
  font-size: 0.95rem;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  background: white;
  font-weight: 500;
  box-sizing: border-box;
  max-width: 100%;
  display: block;
}

.light .search-input { 
  background: linear-gradient(to right, #ffffff, #fafafa);
  border-color: #e5e7eb;
  color: #374151;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
}

.light .search-input:focus { 
  outline: none; 
  border-color: #8b5cf6;
  box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.1), 0 2px 8px rgba(0,0,0,0.04);
  transform: translateY(-1px);
}

.dark .search-input { 
  background: linear-gradient(to right, #1f1f1f, #262626);
  border-color: #374151;
  color: #f3f4f6;
  box-shadow: 0 2px 8px rgba(0,0,0,0.2);
}

.dark .search-input:focus { 
  outline: none; 
  border-color: #10b981;
  box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.1), 0 2px 8px rgba(0,0,0,0.2);
  transform: translateY(-1px);
}

.search-icon {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 1.2rem;
  opacity: 0.6;
  pointer-events: none;
}

.clear-btn {
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(0,0,0,0.05);
  border: none;
  width: 28px;
  height: 28px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  color: #6b7280;
}

.clear-btn:hover { 
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
  transform: translateY(-50%) scale(1.1);
}

.dark .clear-btn {
  background: rgba(255,255,255,0.05);
  color: #9ca3af;
}

.dark .clear-btn:hover {
  background: rgba(239, 68, 68, 0.2);
  color: #f87171;
}

/* Category filters with modern pills */
.filter-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 12px;
  flex: 1 1 100%;
  margin-top: 8px;
  width: 100%;
  padding: 12px 14px;
  border-radius: 14px;
}

.category-pill {
  padding: 10px 20px;
  border: 2px solid transparent;
  border-radius: 12px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  background: rgba(255,255,255,0.9);
  color: #6b7280;
  display: flex;
  align-items: center;
  gap: 6px;
  position: relative;
  overflow: hidden;
  z-index: 0;            /* establish base for pseudo-element */
  isolation: isolate;    /* create stacking context so ::before stays inside */
  border: 1px solid rgba(0,0,0,0.06);
  width: 100%;           /* fill grid cell */
  justify-content: center;
}

.category-pill > * { position: relative; z-index: 1; }

.category-pill::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, var(--pill-color) 0%, var(--pill-color-light) 100%);
  opacity: 0; /* hidden by default; show on hover/active */
  transition: opacity 0.3s ease;
  z-index: 0;
}

.category-pill:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.category-pill:hover { color: #ffffff; border-color: transparent; }
.category-pill:hover::before { opacity: 0.85; }

/* Tone down gradient intensity in dark mode */
.dark .category-pill:hover::before { opacity: 0.70; }

.category-pill.active {
  color: #ffffff;
  border-color: transparent;
  background: transparent; /* let ::before gradient show */
}

.category-pill.active::before {
  opacity: 1;
}
.dark .category-pill.active::before { opacity: 0.80; }

.category-pill[data-category="all"] { --pill-color: #8b5cf6; --pill-color-light: #a78bfa; }
.category-pill[data-category="work"] { --pill-color: #3b82f6; --pill-color-light: #60a5fa; }
.category-pill[data-category="personal"] { --pill-color: #10b981; --pill-color-light: #34d399; }
.category-pill[data-category="other"] { --pill-color: #f59e0b; --pill-color-light: #fbbf24; }

.dark .category-pill { color: #e5e7eb; background: rgba(17,24,39,0.85); border: 1px solid rgba(255,255,255,0.10); }

.dark .category-pill.active {
  background: transparent;
}

.dark .filter-container {
  background: rgba(17,24,39,0.65);
  border: 1px solid rgba(255,255,255,0.08);
  box-shadow: inset 0 1px 2px rgba(0,0,0,0.25);
}

.dark .category-pill:hover {
  box-shadow: 0 4px 12px rgba(0,0,0,0.3);
}

/* Main Content */
.main-content { 
  max-width: 1280px; 
  margin: 0 auto; 
  padding: 0 24px 80px; 
  animation: fadeInUp 0.8s ease 0.3s both;
  overflow-y: visible; /* ensure content relies on document scroll */
}

.events-grid { 
  display: grid; 
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr)); 
  gap: 24px; 
  margin-bottom: 56px; 
}

/* Loading state */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  gap: 24px;
}

.loading-spinner {
  width: 60px;
  height: 60px;
  border: 4px solid rgba(139, 92, 246, 0.1);
  border-top-color: #8b5cf6;
  border-radius: 50%;
  animation: spin 1s cubic-bezier(0.68, -0.55, 0.265, 1.55) infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-text {
  font-size: 1.1rem;
  color: #6b7280;
  font-weight: 500;
  animation: pulse 2s ease infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

/* Empty State with illustration feel */
.empty-state { 
  text-align: center; 
  padding: 80px 20px;
  animation: fadeIn 0.6s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 24px;
  animation: bounce 2s ease infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.empty-state h3 { 
  font-size: 2rem; 
  margin-bottom: 12px;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.dark .empty-state h3 {
  background: linear-gradient(135deg, #a78bfa 0%, #60a5fa 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.empty-state p { 
  font-size: 1.15rem; 
  opacity: 0.7;
  font-weight: 500;
  max-width: 400px;
  margin: 0 auto;
}

/* Error state */
.error-state {
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
  border: 2px solid #fca5a5;
  border-radius: 16px;
  padding: 24px;
  text-align: center;
  max-width: 500px;
  margin: 40px auto;
}

.dark .error-state {
  background: linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(239, 68, 68, 0.05) 100%);
  border-color: #ef4444;
}

.error-icon {
  font-size: 3rem;
  margin-bottom: 16px;
}

.error-state h3 {
  color: #dc2626;
  font-size: 1.5rem;
  margin-bottom: 8px;
}

.dark .error-state h3 {
  color: #f87171;
}

.error-state p {
  color: #b91c1c;
  font-weight: 500;
}

.dark .error-state p {
  color: #fca5a5;
}

/* Event Count with style */
.event-count { 
  max-width: 1280px; 
  margin: 0 auto 40px; 
  padding: 0 24px; 
  text-align: center; 
  font-size: 0.95rem; 
  font-weight: 600;
  color: #8b5cf6;
  animation: fadeIn 0.8s ease 0.5s both;
}

.dark .event-count {
  color: #a78bfa;
}

/* Responsive Design */
@media (max-width: 768px) {
  .header-content { 
    flex-direction: column; 
    gap: 24px; 
    text-align: center; 
  }
  
  .app-title { 
    font-size: 2.2rem; 
  }
  
  .toolbar {
    flex-direction: column;
    gap: 16px;
  }
  
  .search-container {
    width: 100%;
    max-width: none;
  }
  
  .filter-container {
    width: 100%;
  }
  
  .events-grid { 
    grid-template-columns: 1fr; 
  }
}

@media (max-width: 480px) {
  .app-title { 
    font-size: 1.9rem; 
  }
  
  .category-pill {
    padding: 8px 16px;
    font-size: 0.85rem;
  }
  
  .add-event-btn {
    padding: 12px 20px;
    font-size: 0.95rem;
  }
}
      `}</style>

      <header className="header" ref={headerRef}>
        <div className="header-content">
          <h1 className="app-title">Event Manager</h1>
          <div className="header-controls">
            <button
              className="theme-toggle"
              onClick={toggleTheme}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
            <button
              className="add-event-btn"
              onClick={() => {
                setEditingEvent(null);
                setShowEventForm(true);
              }}
            >
              ✨ Add Event
            </button>
          </div>
        </div>
      </header>

      <div className="filters-section" ref={filtersRef}>
        <div className="toolbar" role="group" aria-label="Filters toolbar">
          <div className="search-container">
            <div className="search-wrapper">
              <span className="search-icon" aria-hidden="true">
                🔍
              </span>
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search events... (press / to focus)"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
                aria-label="Search events"
              />
              {searchTerm && (
                <button
                  className="clear-btn"
                  aria-label="Clear search"
                  onClick={() => setSearchTerm("")}
                >
                  ×
                </button>
              )}
            </div>
            <div className="filter-container">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  className={`category-pill ${
                    filterCategory === cat.value ? "active" : ""
                  }`}
                  onClick={() => setFilterCategory(cat.value)}
                  data-category={cat.value}
                  aria-pressed={filterCategory === cat.value}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <main className="main-content">
        {loading ? (
          <EventsGridSkeleton count={eventsPerPage} />
        ) : error ? (
          <div className="error-state">
            <div className="error-icon">⚠️</div>
            <h3>Oops! Something went wrong</h3>
            <p>{error}</p>
          </div>
        ) : currentEvents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📅</div>
            <h3>No events found</h3>
            <p>
              {meta.total === 0
                ? "Ready to organize your life? Create your first event!"
                : "Try adjusting your search or filters to find what you're looking for."}
            </p>
          </div>
        ) : (
          <>
            <div className="events-grid" ref={eventsGridRef}>
              {currentEvents.map((event) => (
                <EventItem
                  key={event._id}
                  event={event}
                  onEdit={() => openEditForm(event)}
                  onDelete={() => openDeleteConfirm(event)}
                />
              ))}
            </div>

            {totalPages > 0 && (
              <Pagination
                currentPage={meta.page || currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                totalItems={meta.total || 0}
                itemsPerPage={meta.limit || eventsPerPage}
                showPageSizeSelector={false}
              />
            )}
          </>
        )}
      </main>

      
      <EventForm
        event={editingEvent}
        isOpen={showEventForm}
        onClose={() => {
          setShowEventForm(false);
          setEditingEvent(null);
        }}
        onSubmit={editingEvent ? handleEditEvent : handleAddEvent}
        loading={modalLoading}
      />

      <DeleteConfirm
        event={deletingEvent}
        isOpen={showDeleteConfirm}
        onClose={() => {
          setShowDeleteConfirm(false);
          setDeletingEvent(null);
        }}
        onConfirm={handleDeleteEvent}
        loading={modalLoading}
      />
    </div>
  );
};

export default EventListScreen;
