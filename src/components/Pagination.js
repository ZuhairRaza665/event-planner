import React, { useState, useEffect } from "react";
import { useTheme } from "../context/ThemeContext";

const createColors = (mode, palette) => ({
  surface: palette.surface || (mode === "dark" ? "#0f1115" : "#ffffff"),
  backgroundSecondary: mode === "dark" ? "#111827" : "#f3f4f6",
  text: palette.text || (mode === "dark" ? "#e5e7eb" : "#111827"),
  textSecondary: mode === "dark" ? "#9aa4b2" : "#6b7280",
  textMuted: "#9ca3af",
  border: palette.inputBorder || (mode === "dark" ? "#2a3340" : "#e5e7eb"),
  shadow: mode === "dark" ? "rgba(0,0,0,0.6)" : "rgba(0,0,0,0.05)",
  shadowMedium: mode === "dark" ? "rgba(0,0,0,0.7)" : "rgba(0,0,0,0.1)",
  primary:
    mode === "dark" ? palette.green || "#0f766e" : palette.blue || "#3b82f6",
  primaryHover: mode === "dark" ? "#115e59" : "#2563eb",
});

const NavButton = ({ onClick, disabled, direction, children, tooltip }) => {
  const { theme: mode, palette } = useTheme();
  const currentColors = createColors(mode, palette);
  const [isHovered, setIsHovered] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  const buttonStyle = {
    width: "44px",
    height: "44px",
    borderRadius: "12px",
    border: `2px solid ${
      disabled ? currentColors.border : currentColors.primary
    }`,
    background: disabled
      ? currentColors.backgroundSecondary
      : isHovered
      ? mode === "dark"
        ? "linear-gradient(135deg, #0f766e 0%, #115e59 100%)"
        : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
      : currentColors.surface,
    color: disabled
      ? currentColors.textMuted
      : isHovered
      ? "#ffffff"
      : currentColors.text,
    cursor: disabled ? "not-allowed" : "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "18px",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    transform:
      isHovered && !disabled
        ? "translateY(-2px) scale(1.05)"
        : "translateY(0) scale(1)",
    boxShadow:
      isHovered && !disabled
        ? "0 12px 24px rgba(0,0,0,0.12)"
        : `0 2px 4px ${currentColors.shadow}`,
    opacity: disabled ? 0.5 : 1,
    position: "relative",
    overflow: "visible",
  };

  const tooltipStyle = {
    position: "absolute",
    top: "-40px",
    left: "50%",
    transform: "translateX(-50%)",
    backgroundColor: mode === "dark" ? "#111827" : "#374151",
    color: "#ffffff",
    padding: "6px 10px",
    borderRadius: "8px",
    fontSize: "12px",
    fontWeight: "600",
    whiteSpace: "nowrap",
    opacity: showTooltip && !disabled ? 1 : 0,
    visibility: showTooltip && !disabled ? "visible" : "hidden",
    transition: "all 0.2s ease",
    zIndex: 10,
    pointerEvents: "none",
    boxShadow: `0 4px 12px ${currentColors.shadowMedium}`,
  };

  const arrowStyle = {
    position: "absolute",
    top: "100%",
    left: "50%",
    transform: "translateX(-50%)",
    width: 0,
    height: 0,
    borderLeft: "5px solid transparent",
    borderRight: "5px solid transparent",
    borderTop: `5px solid ${mode === "dark" ? "#111827" : "#374151"}`,
  };

  return (
    <button
      style={buttonStyle}
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => {
        setIsHovered(true);
        setShowTooltip(true);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        setShowTooltip(false);
      }}
    >
      {children}
      {tooltip && (
        <div style={tooltipStyle}>
          {tooltip}
          <div style={arrowStyle} />
        </div>
      )}
    </button>
  );
};

const PageButton = ({ page, currentPage, onClick, isEllipsis = false }) => {
  const { theme: mode, palette } = useTheme();
  const currentColors = createColors(mode, palette);
  const [isHovered, setIsHovered] = useState(false);
  const [ripples, setRipples] = useState([]);

  const isActive = page === currentPage;
  const isClickable = !isEllipsis;

  const buttonStyle = {
    minWidth: "44px",
    height: "44px",
    borderRadius: "12px",
    border: "none",
    background: isActive
      ? mode === "dark"
        ? "linear-gradient(135deg, #0f766e 0%, #115e59 100%)"
        : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
      : isHovered && isClickable
      ? currentColors.primaryHover + "14"
      : "transparent",
    color: isActive
      ? "#ffffff"
      : isEllipsis
      ? currentColors.textMuted
      : currentColors.text,
    cursor: isClickable ? "pointer" : "default",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "16px",
    fontWeight: isActive ? "700" : "600",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    transform:
      isHovered && isClickable && !isActive
        ? "translateY(-1px) scale(1.05)"
        : "translateY(0) scale(1)",
    boxShadow: isActive
      ? "0 12px 24px rgba(0,0,0,0.12)"
      : isHovered && isClickable
      ? `0 2px 8px ${currentColors.shadowMedium}`
      : "none",
    position: "relative",
    overflow: "hidden",
    animation: isActive ? "activePagePulse 2s ease-in-out infinite" : "none",
  };

  const createRipple = (event) => {
    if (!isClickable || isEllipsis) return;

    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;

    const newRipple = { x, y, size, id: Date.now() };
    setRipples((prev) => [...prev, newRipple]);
    setTimeout(
      () => setRipples((prev) => prev.filter((r) => r.id !== newRipple.id)),
      600
    );

    onClick && onClick(page);
  };

  return (
    <button
      style={buttonStyle}
      onClick={createRipple}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      disabled={!isClickable}
    >
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          style={{
            position: "absolute",
            left: ripple.x,
            top: ripple.y,
            width: ripple.size,
            height: ripple.size,
            backgroundColor: isActive
              ? "rgba(255, 255, 255, 0.25)"
              : `${currentColors.primary}20`,
            borderRadius: "50%",
            transform: "scale(0)",
            animation: "ripple 0.6s linear",
            pointerEvents: "none",
          }}
        />
      ))}
      {isEllipsis ? "⋯" : page}
    </button>
  );
};

const PageInfo = ({ currentPage, totalPages, totalItems, itemsPerPage }) => {
  const { theme: mode, palette } = useTheme();
  const currentColors = createColors(mode, palette);

  const nTotal = Number(totalItems) || 0;
  const nPerPage = Number(itemsPerPage) || 0;
  const nPage = Number(currentPage) || 1;
  const hasItems = nTotal > 0 && nPerPage > 0;
  const rawStart = (nPage - 1) * nPerPage + 1;
  const rawEnd = nPage * nPerPage;
  const endItem = hasItems ? Math.min(rawEnd, nTotal) : 0;
  const startItem = hasItems ? Math.min(rawStart, endItem) : 0;

  const infoStyle = {
    color: currentColors.textSecondary,
    fontSize: "14px",
    fontWeight: "500",
    animation: "fadeIn 0.5s ease-out",
  };
  const highlightStyle = { color: currentColors.primary, fontWeight: "700" };

  return (
    <div style={infoStyle}>
      {hasItems ? (
        <>
          Showing{" "}
          <span style={highlightStyle}>
            {startItem}-{endItem}
          </span>{" "}
          of <span style={highlightStyle}>{totalItems}</span> events
        </>
      ) : (
        <>No events found</>
      )}
    </div>
  );
};

const PageSizeSelector = ({
  pageSize,
  onPageSizeChange,
  options = [5, 10, 20, 50],
}) => {
  const { theme: mode, palette } = useTheme();
  const currentColors = createColors(mode, palette);
  const [isOpen, setIsOpen] = useState(false);

  const selectStyle = { position: "relative", display: "inline-block" };
  const buttonStyle = {
    padding: "8px 16px",
    borderRadius: "8px",
    border: `2px solid ${currentColors.border}`,
    backgroundColor: currentColors.surface,
    color: currentColors.text,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "14px",
    fontWeight: "600",
    transition: "all 0.2s ease",
    minWidth: "80px",
    justifyContent: "space-between",
  };
  const dropdownStyle = {
    position: "absolute",
    top: "100%",
    right: 0,
    marginTop: "4px",
    backgroundColor: currentColors.surface,
    border: `2px solid ${currentColors.border}`,
    borderRadius: "8px",
    boxShadow: `0 8px 24px ${currentColors.shadowMedium}`,
    zIndex: 20,
    overflow: "hidden",
    minWidth: "120px",
    animation: isOpen ? "slideInDown 0.2s ease-out" : "slideInUp 0.2s ease-out",
  };
  const optionStyle = {
    padding: "10px 16px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "500",
    color: currentColors.text,
    transition: "all 0.2s ease",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  };

  return (
    <div style={selectStyle}>
      <button
        style={{
          ...buttonStyle,
          borderColor: isOpen ? currentColors.primary : currentColors.border,
        }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{pageSize} per page</span>
        <span
          style={{
            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.2s ease",
          }}
        >
          ▼
        </span>
      </button>
      {isOpen && (
        <div style={dropdownStyle}>
          {options.map((option) => (
            <div
              key={option}
              style={optionStyle}
              onClick={() => {
                onPageSizeChange(option);
                setIsOpen(false);
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor =
                  currentColors.backgroundSecondary;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
              }}
            >
              <span>{option} per page</span>
              {option === pageSize && (
                <span style={{ color: currentColors.primary }}>✓</span>
              )}
            </div>
          ))}
        </div>
      )}
      {isOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 10,
          }}
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};

const Pagination = ({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  totalItems = 0,
  itemsPerPage = 10,
  onPageSizeChange,
  showInfo = true,
  showPageSizeSelector = true,
  maxVisiblePages = 7,
}) => {
  const { theme: mode, palette } = useTheme();
  const currentColors = createColors(mode, palette);
  const [isLoading, setIsLoading] = useState(false);

  if (totalPages <= 1 && !showInfo) return null;

  const handlePageChange = async (page) => {
    if (page === currentPage || page < 1 || page > totalPages) return;
    setIsLoading(true);
    try {
      await onPageChange(page);
    } finally {
      setTimeout(() => setIsLoading(false), 300);
    }
  };

  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      const startPage = Math.max(
        2,
        currentPage - Math.floor((maxVisiblePages - 3) / 2)
      );
      const endPage = Math.min(totalPages - 1, startPage + maxVisiblePages - 4);
      if (startPage > 2) pages.push("ellipsis-start");
      for (let i = startPage; i <= endPage; i++) pages.push(i);
      if (endPage < totalPages - 1) pages.push("ellipsis-end");
      if (totalPages > 1) pages.push(totalPages);
    }
    return pages;
  };

  const containerStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    alignItems: "center",
    padding: "24px 0",
    animation: "fadeIn 0.6s ease-out",
    opacity: isLoading ? 0.7 : 1,
    transition: "opacity 0.3s ease",
    position: "relative",
  };
  const paginationStyle = {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexWrap: "wrap",
    justifyContent: "center",
  };
  const topRowStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    maxWidth: "800px",
    flexWrap: "wrap",
    gap: "16px",
  };
  const loadingOverlayStyle = {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    display: isLoading ? "flex" : "none",
    alignItems: "center",
    gap: "8px",
    color: currentColors.primary,
    fontSize: "14px",
    fontWeight: "600",
  };
  const spinnerStyle = {
    width: "16px",
    height: "16px",
    border: `2px solid ${currentColors.primary}30`,
    borderTop: `2px solid ${currentColors.primary}`,
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  };

  return (
    <div style={containerStyle}>
      <div style={topRowStyle}>
        {showInfo && (
          <PageInfo
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
          />
        )}
        {showPageSizeSelector && onPageSizeChange && (
          <PageSizeSelector
            pageSize={itemsPerPage}
            onPageSizeChange={onPageSizeChange}
          />
        )}
      </div>
      {totalPages > 1 && (
        <div style={paginationStyle}>
          <NavButton
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1 || isLoading}
            direction="prev"
            tooltip="Previous Page"
          >
            ⬅️
          </NavButton>
          {getPageNumbers().map((page, idx) => (
            <PageButton
              key={typeof page === "string" ? `${page}-${idx}` : page}
              page={page}
              currentPage={currentPage}
              onClick={handlePageChange}
              isEllipsis={typeof page === "string"}
            />
          ))}
          <NavButton
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages || isLoading}
            direction="next"
            tooltip="Next Page"
          >
            ➡️
          </NavButton>
        </div>
      )}
      <style>{`
        @keyframes ripple { to { transform: scale(4); opacity: 0; } }
        @keyframes activePagePulse { 0%, 100% { box-shadow: 0 4px 12px ${currentColors.primary}40, 0 0 0 3px ${currentColors.primary}20; } 50% { box-shadow: 0 6px 16px ${currentColors.primary}60, 0 0 0 5px ${currentColors.primary}30; } }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

const PaginationWithKeyboard = (props) => {
  const { currentPage, totalPages, onPageChange } = props;
  useEffect(() => {
    const handleKeyPress = (event) => {
      if (
        event.target.tagName === "INPUT" ||
        event.target.tagName === "TEXTAREA"
      )
        return;
      switch (event.key) {
        case "ArrowLeft":
          event.preventDefault();
          if (currentPage > 1) onPageChange(currentPage - 1);
          break;
        case "ArrowRight":
          event.preventDefault();
          if (currentPage < totalPages) onPageChange(currentPage + 1);
          break;
        case "Home":
          event.preventDefault();
          if (currentPage !== 1) onPageChange(1);
          break;
        case "End":
          event.preventDefault();
          if (currentPage !== totalPages) onPageChange(totalPages);
          break;
        default:
          break;
      }
    };
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [currentPage, totalPages, onPageChange]);
  return <Pagination {...props} />;
};

export default PaginationWithKeyboard;
