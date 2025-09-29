import React from 'react';
import { useTheme } from '../context/ThemeContext';

const createColors = (mode, palette) => ({
  surface: palette.surface || (mode === 'dark' ? '#1f1f1f' : '#ffffff'),
  backgroundSecondary: mode === 'dark' ? '#1f2937' : '#f3f4f6',
  text: palette.text || (mode === 'dark' ? '#f3f4f6' : '#111827'),
  textSecondary: mode === 'dark' ? '#9ca3af' : '#6b7280',
  border: palette.inputBorder || (mode === 'dark' ? '#374151' : '#e5e7eb'),
  primary: mode === 'dark' ? (palette.green || '#10b981') : (palette.blue || '#3b82f6'),
});

const SkeletonElement = ({ width, height, borderRadius = '8px', style = {} }) => {
  const { theme: mode, palette } = useTheme();
  const COLORS = createColors(mode, palette);

  const skeletonStyle = {
    width,
    height,
    borderRadius,
    background: mode === 'dark' 
      ? 'linear-gradient(90deg, #2a2a2a 0%, #3a3a3a 50%, #2a2a2a 100%)'
      : 'linear-gradient(90deg, #f0f0f0 0%, #e0e0e0 50%, #f0f0f0 100%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.5s ease-in-out infinite',
    ...style
  };

  return <div style={skeletonStyle} />;
};

const EventItemSkeleton = () => {
  const { theme: mode, palette } = useTheme();
  const currentColors = createColors(mode, palette);

  const cardStyle = {
    background: mode === 'dark'
      ? 'linear-gradient(135deg, rgba(31,31,31,0.85), rgba(23,23,23,0.65))'
      : 'linear-gradient(135deg, rgba(255,255,255,0.95), rgba(250,250,250,0.85))',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  };

  const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: '12px',
    marginBottom: '16px',
    paddingTop: '16px',
    borderTop: `1px solid ${currentColors.border}`
  };

  const descriptionStyle = {
    marginBottom: '16px'
  };

  const metaStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
    marginTop: '16px',
    paddingTop: '16px',
    borderTop: `1px solid ${currentColors.border}`
  };

  const dateDisplayStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  };

  return (
    <div style={cardStyle}>
      <SkeletonElement 
        width="8px" 
        height="8px" 
        borderRadius="50%" 
        style={{ position: 'absolute', top: '16px', right: '16px' }}
      />
      <div style={headerStyle}>
        <div style={{ flex: 1, paddingRight: '60px' }}>
          <SkeletonElement 
            width="70%" 
            height="24px" 
            borderRadius="6px" 
            style={{ marginBottom: '12px' }}
          />
          <SkeletonElement 
            width="90px" 
            height="24px" 
            borderRadius="20px"
          />
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <SkeletonElement width="36px" height="36px" borderRadius="10px" />
          <SkeletonElement width="36px" height="36px" borderRadius="10px" />
        </div>
      </div>
      <div style={descriptionStyle}>
        <SkeletonElement 
          width="100%" 
          height="20px" 
          borderRadius="4px" 
          style={{ marginBottom: '8px' }}
        />
        <SkeletonElement 
          width="85%" 
          height="20px" 
          borderRadius="4px" 
          style={{ marginBottom: '8px' }}
        />
        <SkeletonElement 
          width="60%" 
          height="20px" 
          borderRadius="4px"
        />
      </div>
      <div style={metaStyle}>
        <div style={dateDisplayStyle}>
          <SkeletonElement width="16px" height="16px" borderRadius="2px" />
          <SkeletonElement width="120px" height="16px" borderRadius="4px" />
          <SkeletonElement width="4px" height="4px" borderRadius="50%" />
          <SkeletonElement width="16px" height="16px" borderRadius="2px" />
          <SkeletonElement width="80px" height="16px" borderRadius="4px" />
        </div>
        <SkeletonElement width="80px" height="28px" borderRadius="20px" />
      </div>
      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        
        @keyframes fadeInSkeleton {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

const EventsGridSkeleton = ({ count = 6 }) => {
  const skeletons = Array.from({ length: count }, (_, index) => (
    <EventItemSkeleton key={`skeleton-${index}`} />
  ));

  return (
    <div style={{ 
      display: 'grid', 
      gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', 
      gap: '24px' 
    }}>
      {skeletons}
    </div>
  );
};

export { EventItemSkeleton, EventsGridSkeleton };
export default EventItemSkeleton;