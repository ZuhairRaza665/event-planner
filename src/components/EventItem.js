import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';

const createColors = (mode, palette) => ({
  surface: palette.surface || (mode === 'dark' ? '#0f1115' : '#ffffff'),
  backgroundSecondary: mode === 'dark' ? '#111827' : '#f3f4f6',
  text: palette.text || (mode === 'dark' ? '#e5e7eb' : '#111827'),
  textSecondary: mode === 'dark' ? '#9aa4b2' : '#6b7280',
  textMuted: '#9ca3af',
  border: palette.inputBorder || (mode === 'dark' ? '#2a3340' : '#e5e7eb'),
  shadow: mode === 'dark' ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.05)',
  shadowMedium: mode === 'dark' ? 'rgba(0,0,0,0.7)' : 'rgba(0,0,0,0.1)',
  shadowLarge: mode === 'dark' ? 'rgba(0,0,0,0.8)' : 'rgba(0,0,0,0.15)',
  primary: mode === 'dark' ? (palette.green || '#0f766e') : (palette.blue || '#3b82f6'),
  primaryHover: mode === 'dark' ? '#115e59' : '#2563eb',
  error: palette.red || '#ef4444',
  warning: palette.amber || '#f59e0b',
  success: palette.green || '#10b981',
});

const CATEGORIES = {
  work: { 
    label: 'Work', 
    icon: '💼', 
    color: '#3b82f6',
    lightBg: '#dbeafe',
    darkBg: '#1e3a8a'
  },
  personal: { 
    label: 'Personal', 
    icon: '👤', 
    color: '#10b981',
    lightBg: '#d1fae5',
    darkBg: '#065f46'
  },
  other: { 
    label: 'Other', 
    icon: '📝', 
    color: '#6b7280',
    lightBg: '#f3f4f6',
    darkBg: '#374151'
  }
};

const ActionButton = ({ onClick, icon, color, hoverColor, tooltip, disabled = false }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  const buttonStyle = {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    border: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '16px',
    transition: 'all 0.3s ease',
    backgroundColor: isHovered && !disabled ? hoverColor : 'transparent',
    color: isHovered && !disabled ? '#ffffff' : color,
    transform: isHovered && !disabled ? 'scale(1.1) translateY(-2px)' : 'scale(1)',
    boxShadow: isHovered && !disabled ? `0 4px 12px ${hoverColor}40`  : 'none',
    opacity: disabled ? 0.5 : 1,
    position: 'relative'
  };

  const tooltipStyle = {
    position: 'absolute',
    top: '-35px',
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: '#374151',
    color: '#ffffff',
    padding: '4px 8px',
    borderRadius: '6px',
    fontSize: '12px',
    whiteSpace: 'nowrap',
    opacity: showTooltip ? 1 : 0,
    visibility: showTooltip ? 'visible' : 'hidden',
    transition: 'all 0.2s ease',
    zIndex: 10,
    pointerEvents: 'none'
  };

  return (
    <button
      style={buttonStyle}
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => { setIsHovered(true); setShowTooltip(true); }}
      onMouseLeave={() => { setIsHovered(false); setShowTooltip(false); }}
    >
      {icon}
      <div style={tooltipStyle}>
        {tooltip}
        <div style={{ position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)', width: 0, height: 0, borderLeft: '4px solid transparent', borderRight: '4px solid transparent', borderTop: `4px solid #374151` }} />
      </div>
    </button>
  );
};

const StatusBadge = ({ date }) => {
  const { theme: mode, palette } = useTheme();
  const COLORS = createColors(mode, palette);
  const eventDate = new Date(date);
  const now = new Date();
  const diffTime = eventDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const diffHours = Math.ceil(diffTime / (1000 * 60 * 60));

  let status, statusColor, statusBg, statusIcon;
  const isDark = mode === 'dark';

  if (diffTime < 0) {
    status = 'Past';
    statusColor = isDark ? '#9ca3af' : '#6b7280';
    statusBg = isDark ? '#1f2937' : '#f3f4f6';
    statusIcon = '🕐';
  } else if (diffHours < 1) {
    status = 'Starting Soon!';
    statusColor = isDark ? '#fbbf24' : '#d97706';
    statusBg = isDark ? '#3b2f0b' : '#fef3c7';
    statusIcon = '⚡';
  } else if (diffDays === 0) {
    status = 'Today';
    statusColor = isDark ? '#34d399' : '#059669';
    statusBg = isDark ? '#065f46' : '#d1fae5';
    statusIcon = '🎯';
  } else if (diffDays === 1) {
    status = 'Tomorrow';
    statusColor = isDark ? '#93c5fd' : '#2563eb';
    statusBg = isDark ? '#1e3a8a' : '#dbeafe';
    statusIcon = '📅';
  } else if (diffDays <= 7) {
    status = `${diffDays} days`;
    statusColor = isDark ? '#c4b5fd' : '#7c3aed';
    statusBg = isDark ? '#4c1d95' : '#ede9fe';
    statusIcon = '📆';
  } else {
    status = `${diffDays} days`;
    statusColor = isDark ? '#9ca3af' : '#4b5563';
    statusBg = isDark ? '#111827' : '#f9fafb';
    statusIcon = '🗓️';
  }

  const badgeStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '4px 8px',
    borderRadius: '20px',
    backgroundColor: statusBg,
    color: statusColor,
    fontSize: '12px',
    fontWeight: '600',
    border: isDark ? '1px solid rgba(255,255,255,0.08)' : '1px solid rgba(0,0,0,0.06)',
    animation: diffHours < 1 ? 'pulse 2s infinite' : 'none'
  };

  return (
    <span style={badgeStyle}>
      <span>{statusIcon}</span>
      {status}
    </span>
  );
};

const DateDisplay = ({ date }) => {
  const { theme: mode, palette } = useTheme();
  const COLORS = createColors(mode, palette);
  const eventDate = new Date(date);
  
  const dateStyle = { display: 'flex', alignItems: 'center', gap: '8px', color: COLORS.textSecondary, fontSize: '14px' };
  const timeStyle = { fontWeight: '600', color: COLORS.text };

  const formatDate = (date) => date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  const formatTime = (date) => date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

  return (
    <div style={dateStyle}>
      <span>📅</span>
      <span>{formatDate(eventDate)}</span>
      <span style={{ color: COLORS.border }}>•</span>
      <span style={timeStyle}>🕐 {formatTime(eventDate)}</span>
    </div>
  );
};

const CategoryBadge = ({ category }) => {
  const { theme: mode, palette } = useTheme();
  const COLORS = createColors(mode, palette);
  const categoryInfo = CATEGORIES[category] || CATEGORIES.other;

  const isDark = mode === 'dark';
  const bg = isDark ? categoryInfo.darkBg : categoryInfo.lightBg;
  const textColor = isDark ? '#e5e7eb' : categoryInfo.color;
  const badgeStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 12px',
    borderRadius: '20px',
    backgroundColor: bg,
    color: textColor,
    fontSize: '13px',
    fontWeight: '600',
    border: `1px solid ${categoryInfo.color}50`,
    boxShadow: isDark ? '0 2px 8px rgba(0,0,0,0.35)' : '0 1px 2px rgba(0,0,0,0.06)'
  };

  return (
    <span style={badgeStyle}>
      <span style={{ fontSize: '14px' }}>{categoryInfo.icon}</span>
      {categoryInfo.label}
    </span>
  );
};

const EventItem = ({ event, onEdit, onDelete }) => {
  const { theme: mode, palette } = useTheme();
  const currentColors = createColors(mode, palette);
  const [isHovered, setIsHovered] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [shouldTruncate, setShouldTruncate] = useState(false);
  const descriptionRef = useRef(null);
  
  const eventDate = new Date(event.date);
  const isPast = eventDate < new Date();
  const isToday = eventDate.toDateString() === new Date().toDateString();
  const isSoon = (eventDate.getTime() - new Date().getTime()) < 3600000;

  useEffect(() => {
    if (descriptionRef.current && event.description) {
      const lineHeight = parseInt(getComputedStyle(descriptionRef.current).lineHeight);
      const maxHeight = lineHeight * 2;
      setShouldTruncate(descriptionRef.current.scrollHeight > maxHeight);
    }
  }, [event.description]);

  const cardStyle = {
    background: mode === 'dark'
      ? 'linear-gradient(135deg, rgba(31,31,31,0.85), rgba(23,23,23,0.65))'
      : 'linear-gradient(135deg, rgba(255,255,255,0.95), rgba(250,250,250,0.85))',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    borderRadius: '20px',
    padding: '22px',
    marginBottom: '20px',
    border: `1px solid ${currentColors.border}`,
    boxShadow: isHovered
      ? `0 16px 40px ${mode === 'dark' ? 'rgba(0,0,0,0.35)' : 'rgba(0,0,0,0.12)'} , 0 0 0 1px ${currentColors.primary}22`
      : `0 10px 24px ${mode === 'dark' ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.06)'}`,
    transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
    transform: isHovered ? 'translateY(-4px) scale(1.01)' : 'translateY(0) scale(1)',
    cursor: 'pointer',
    position: 'relative',
    overflow: 'visible',
    opacity: isPast ? 0.9 : 1,
    animation: 'slideInUp 0.6s ease-out'
  };

  const gradientStyle = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: `linear-gradient(135deg, ${currentColors.primary}18, transparent)`,
    opacity: isHovered ? 1 : 0,
    transition: 'opacity 0.3s ease',
    pointerEvents: 'none'
  };
  const priorityIndicatorStyle = { position: 'absolute', top: '16px', right: '16px', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: isSoon ? '#ef4444' : (isToday ? '#f59e0b' : 'transparent'), animation: isSoon ? 'pulse 2s infinite' : 'none', boxShadow: isSoon ? '0 0 8px #ef444470' : 'none' };
  const headerStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px', position: 'relative', zIndex: 2 };
  const titleStyle = { fontSize: '20px', fontWeight: '700', color: currentColors.text, marginBottom: '8px', lineHeight: '1.2', wordBreak: 'break-word' };
  const descriptionStyle = { color: currentColors.textSecondary, fontSize: '15px', lineHeight: '1.5', marginBottom: '16px', position: 'relative', maxHeight: isExpanded ? 'none' : '3em', overflow: 'hidden', transition: 'max-height 0.3s ease' };
  const actionsStyle = { display: 'flex', gap: '8px', opacity: isHovered ? 1 : 0.7, transition: 'opacity 0.3s ease' };
  const metaStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginTop: '16px', paddingTop: '16px', borderTop: `1px solid ${currentColors.border}` , position: 'relative', zIndex: 2 };
  const expandButtonStyle = { background: 'none', border: 'none', color: currentColors.primary, cursor: 'pointer', fontSize: '13px', fontWeight: '600', padding: '4px 0', transition: 'all 0.2s ease' };

  return (
    <div style={cardStyle} onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
      <div style={gradientStyle} />
      <div style={priorityIndicatorStyle} />

      <div style={headerStyle}>
        <div style={{ flex: 1, paddingRight: '60px' }}>
          <h3 style={titleStyle}>{event.title}</h3>
          <StatusBadge date={event.date} />
        </div>
        <div style={actionsStyle}>
          <ActionButton onClick={(e) => { e.stopPropagation(); onEdit(event); }} icon="✏️" color={currentColors.textSecondary} hoverColor={currentColors.primary} tooltip="Edit Event" />
          <ActionButton onClick={(e) => { e.stopPropagation(); onDelete(event); }} icon="🗑️" color={currentColors.textSecondary} hoverColor={currentColors.error} tooltip="Delete Event" />
        </div>
      </div>

      {event.description && (
        <div>
          <div ref={descriptionRef} style={descriptionStyle}>{event.description}</div>
          {shouldTruncate && (
            <button
              style={expandButtonStyle}
              onClick={(e) => { e.stopPropagation(); setIsExpanded(!isExpanded); }}
              onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
              onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
            >
              {isExpanded ? '📖 Show Less' : '📚 Read More'}
            </button>
          )}
        </div>
      )}

      <div style={metaStyle}>
        <DateDisplay date={event.date} />
        <CategoryBadge category={event.category} />
      </div>

      <style>{`
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        @keyframes slideInUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
};

export default EventItem;

