import React, { useState, useEffect, useCallback } from "react";
import ReactDOM from "react-dom";
import { useTheme } from "../context/ThemeContext";

const createColors = (mode, palette) => ({
  surface:
    mode === "dark"
      ? "linear-gradient(135deg, rgba(31,31,31,0.95), rgba(23,23,23,0.85))"
      : "linear-gradient(135deg, rgba(255,255,255,0.95), rgba(250,250,250,0.85))",
  background: mode === "dark" ? "#1f1f1f" : "#ffffff",
  backgroundSecondary: mode === "dark" ? "#1f2937" : "#f8fafc",
  text: mode === "dark" ? "#f3f4f6" : "#1f2937",
  textSecondary: mode === "dark" ? "#9ca3af" : "#6b7280",
  textMuted: mode === "dark" ? "#6b7280" : "#9ca3af",
  border: mode === "dark" ? "#374151" : "#e5e7eb",
  shadow: mode === "dark" ? "rgba(0,0,0,0.3)" : "rgba(0,0,0,0.1)",
  shadowLarge: mode === "dark" ? "rgba(0,0,0,0.5)" : "rgba(0,0,0,0.15)",
  primary: mode === "dark" ? "#10b981" : "#3b82f6",
  primaryHover: mode === "dark" ? "#059669" : "#2563eb",
  error: "#ef4444",
});

const CATEGORIES = [
  { value: "work", label: "Work", icon: "💼", color: "#3b82f6" },
  { value: "personal", label: "Personal", icon: "🏠", color: "#10b981" },
  { value: "other", label: "Other", icon: "📌", color: "#f59e0b" },
];

const ModalBackdrop = ({ isOpen, onClose, children }) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);

    const html = document.documentElement;
    const body = document.body;
    const scrollY = window.scrollY || window.pageYOffset || 0;

    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPosition = body.style.position;
    const prevBodyTop = body.style.top;
    const prevBodyWidth = body.style.width;
    const prevBodyLeft = body.style.left;
    const prevBodyRight = body.style.right;

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.position = prevBodyPosition;
      body.style.top = prevBodyTop;
      body.style.left = prevBodyLeft;
      body.style.right = prevBodyRight;
      body.style.width = prevBodyWidth;
      const y =
        Math.abs(parseInt((prevBodyTop || "0").replace("px", ""), 10)) ||
        scrollY;
      window.scrollTo(0, y);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div
      className="modal-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {children}
    </div>,
    document.body
  );
};

const FormField = ({ label, required, error, children }) => (
  <div className="form-field">
    <label className="form-label">
      {label}
      {required && <span className="required">*</span>}
    </label>
    {children}
    {error && (
      <div className="form-error">
        <span>⚠️</span>
        <span>{error}</span>
      </div>
    )}
  </div>
);

const Input = ({
  type = "text",
  value,
  onChange,
  placeholder,
  error,
  name,
  disabled = false,
  autoFocus = false,
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const inputClass = `form-input ${error ? "error" : ""} ${
    isFocused ? "focused" : ""
  } ${disabled ? "disabled" : ""}`;

  if (type === "textarea") {
    return (
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        autoFocus={autoFocus}
        className={inputClass}
        rows={4}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
      />
    );
  }

  return (
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      autoFocus={autoFocus}
      className={inputClass}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
    />
  );
};

const CategorySelector = ({ value, onChange, error, disabled = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = React.useRef(null);
  const [dropdownStyle, setDropdownStyle] = useState({});
  const DROPDOWN_MIN_HEIGHT = 140;

  const selectedCategory =
    CATEGORIES.find((cat) => cat.value === value) || CATEGORIES[0];

  const updatePosition = useCallback(() => {
    const btn = buttonRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const viewportH = window.innerHeight;
    const spaceBelow = viewportH - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openUp = spaceBelow < DROPDOWN_MIN_HEIGHT && spaceAbove > spaceBelow;
    const maxHeight = Math.min(
      360,
      Math.max(160, openUp ? spaceAbove : spaceBelow)
    );
    const left = Math.max(
      8,
      Math.min(rect.left, window.innerWidth - 8 - rect.width)
    );

    setDropdownStyle({
      position: "fixed",
      top: openUp ? undefined : Math.round(rect.bottom + 6),
      bottom: openUp ? Math.round(viewportH - rect.top + 6) : undefined,
      left: Math.round(left),
      width: Math.round(rect.width),
      maxHeight: `min(60vh, ${Math.round(maxHeight)}px)`,
      zIndex: 1100,
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    updatePosition();
    const onScroll = () => updatePosition();
    const onResize = () => updatePosition();
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
  }, [isOpen, updatePosition]);

  const selectCategory = (category) => {
    onChange({ target: { name: "category", value: category.value } });
    setIsOpen(false);
  };

  return (
    <div className="category-selector">
      <div
        ref={buttonRef}
        className={`category-selected ${error ? "error" : ""} ${
          isOpen ? "open" : ""
        }`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
      >
        <div className="category-content">
          <span className="category-icon">{selectedCategory.icon}</span>
          <span className="category-label">{selectedCategory.label}</span>
        </div>
        <span className="dropdown-arrow">▼</span>
      </div>

      {isOpen && (
        <>
          {ReactDOM.createPortal(
            <div
              className="category-dropdown"
              style={dropdownStyle}
              onWheel={(e) => e.stopPropagation()}
              onTouchMove={(e) => e.stopPropagation()}
            >
              {CATEGORIES.map((category) => (
                <div
                  key={category.value}
                  className={`category-option ${
                    value === category.value ? "selected" : ""
                  }`}
                  onClick={() => selectCategory(category)}
                >
                  <span className="category-icon">{category.icon}</span>
                  <span className="category-label">{category.label}</span>
                  {value === category.value && (
                    <span className="check-mark">✓</span>
                  )}
                </div>
              ))}
            </div>,
            document.body
          )}
          {ReactDOM.createPortal(
            <div
              className="category-backdrop"
              onClick={() => setIsOpen(false)}
              style={{ position: "fixed", inset: 0, zIndex: 1099 }}
            />,
            document.body
          )}
        </>
      )}
    </div>
  );
};

const LoadingSpinner = () => <div className="loading-spinner" />;

const EventForm = ({ event, isOpen, onClose, onSubmit, loading = false }) => {
  const { theme: mode } = useTheme();
  const colors = createColors(mode);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    category: "work",
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      if (event) {
        const eventDate = event.date ? new Date(event.date) : null;
        const formattedDate = eventDate
          ? new Date(
              eventDate.getTime() - eventDate.getTimezoneOffset() * 60000
            )
              .toISOString()
              .slice(0, 16)
          : "";

        setFormData({
          title: event.title || "",
          description: event.description || "",
          date: formattedDate,
          category: event.category || "work",
        });
      } else {
        setFormData({
          title: "",
          description: "",
          date: "",
          category: "work",
        });
      }
      setErrors({});
    }
  }, [event, isOpen]);

  const validate = useCallback(() => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Event title is required";
    } else if (formData.title.trim().length < 2) {
      newErrors.title = "Title must be at least 2 characters";
    }

    if (!formData.date) {
      newErrors.date = "Date and time are required";
    } else {
      const selectedDate = new Date(formData.date);
      if (selectedDate < new Date()) {
        newErrors.date = "Event date cannot be in the past";
      }
    }

    return newErrors;
  }, [formData]);

  const handleSubmit = useCallback(async () => {
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      await onSubmit({
        ...formData,
        title: formData.title.trim(),
        description: formData.description.trim(),
        date: new Date(formData.date).toISOString(),
      });
    } catch (error) {
      console.error("Form submission error:", error);
    }
  }, [formData, validate, onSubmit]);

  const handleChange = useCallback(
    (e) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));

      if (errors[name]) {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors[name];
          return newErrors;
        });
      }
    },
    [errors]
  );

  if (!isOpen) return null;

  return (
    <>
      <ModalBackdrop isOpen={isOpen} onClose={onClose}>
        <div
          className={`event-form-modal ${mode}`}
          onClick={(e) => e.stopPropagation()}
        >
          <button className="close-button" onClick={onClose} disabled={loading}>
            ×
          </button>
          <div className="modal-header">
            <h2 className="modal-title">
              {event ? "✏️ Edit Event" : "✨ Create Event"}
            </h2>
            <p className="modal-subtitle">
              {event
                ? "Update your event details"
                : "Fill in the details for your new event"}
            </p>
          </div>
          <div className="modal-form">
            <FormField label="Event Title" required error={errors.title}>
              <Input
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter event title..."
                error={errors.title}
                disabled={loading}
                autoFocus={!event}
              />
            </FormField>

            <FormField label="Description" error={errors.description}>
              <Input
                type="textarea"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Add details or notes (optional)..."
                error={errors.description}
                disabled={loading}
              />
            </FormField>

            <FormField label="Date & Time" required error={errors.date}>
              <Input
                type="datetime-local"
                name="date"
                value={formData.date}
                onChange={handleChange}
                error={errors.date}
                disabled={loading}
              />
            </FormField>

            <FormField label="Category" required error={errors.category}>
              <CategorySelector
                value={formData.category}
                onChange={handleChange}
                error={errors.category}
                disabled={loading}
              />
            </FormField>
          </div>
          <div className="modal-footer">
            <button className="btn-cancel" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button
              className="btn-submit"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <>
                  <LoadingSpinner />
                  {event ? "Updating..." : "Creating..."}
                </>
              ) : event ? (
                "Update Event"
              ) : (
                "Create Event"
              )}
            </button>
          </div>
        </div>
      </ModalBackdrop>
      <style>{`
        .modal-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          height: 100%;
          min-height: 100vh;
          background: rgba(0, 0, 0, 0.65);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 20px;
          backdrop-filter: blur(12px);
          animation: fadeIn 0.3s ease;
          overflow: hidden;
          overscroll-behavior: contain;
          touch-action: auto;
        }

        .event-form-modal {
          background: ${colors.surface};
          backdrop-filter: blur(10px);
          border-radius: 24px;
          width: min(520px, calc(100vw - 40px));
          max-width: 520px;
          max-height: calc(100vh - 40px);
          overflow: hidden;
          box-shadow: 0 25px 50px ${colors.shadowLarge};
          border: 1px solid ${colors.border};
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          z-index: 1001;
          display: flex;
          flex-direction: column;
          animation: fadeInOnly 0.18s ease-out;
          overscroll-behavior: contain;
        }

        .event-form-modal, .modal-form, .form-input, .category-selected {
          box-sizing: border-box;
        }

        .close-button {
          position: absolute;
          top: 20px;
          right: 20px;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: none;
          background: ${colors.backgroundSecondary};
          color: ${colors.textSecondary};
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          transition: all 0.2s ease;
          z-index: 10;
        }

        .close-button:hover {
          background: ${colors.border};
          transform: scale(1.1);
        }

        .close-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .modal-header {
          padding: 32px 32px 24px 32px;
          border-bottom: 1px solid ${colors.border};
        }

        .modal-title {
          font-size: 28px;
          font-weight: 800;
          margin: 0 0 12px 0;
          color: ${colors.text};
          background: ${
            mode === "dark"
              ? "linear-gradient(135deg, #a78bfa 0%, #60a5fa 100%)"
              : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
          };
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .modal-subtitle {
          color: ${colors.textSecondary};
          font-size: 15px;
          margin: 0;
          line-height: 1.5;
        }

        /* Modal Form */
        .modal-form {
          padding: 32px;
          flex: 1;
          overflow: auto;
          overflow-x: hidden;
          /* Make room and style for subtle scrollbars */
          scrollbar-width: thin; /* Firefox */
          scrollbar-color: ${colors.border} ${
        colors.backgroundSecondary
      }; /* Firefox */
          /* Smooth scrolling on iOS and prevent scroll chaining */
          -webkit-overflow-scrolling: touch;
          overscroll-behavior: contain;
        }

        /* WebKit Scrollbar Styling (Chrome, Edge, Safari) */
        .modal-form::-webkit-scrollbar {
          width: 8px;
        }
        .modal-form::-webkit-scrollbar-track {
          background: transparent;
        }
        .modal-form::-webkit-scrollbar-thumb {
          background: ${colors.border};
          border-radius: 8px;
          border: 2px solid transparent; /* creates inset, slimmer look */
          background-clip: padding-box;
        }
        .modal-form::-webkit-scrollbar-thumb:hover {
          background: ${colors.textSecondary}80;
          background-clip: padding-box;
        }

        /* Form Field */
        .form-field {
          margin-bottom: 28px;
        }

        .form-label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 15px;
          font-weight: 600;
          color: ${colors.text};
          margin-bottom: 10px;
        }

        .required {
          color: ${colors.error};
        }

        .form-input {
          width: 100%;
          padding: 16px 18px;
          border: 2px solid ${colors.border};
          border-radius: 14px;
          background: ${colors.background};
          color: ${colors.text};
          font-size: 16px;
          font-family: inherit;
          transition: all 0.3s ease;
          outline: none;
          box-shadow: 0 1px 3px ${colors.shadow};
        }

        .form-input:focus, .form-input.focused {
          border-color: ${colors.primary};
          box-shadow: 0 0 0 3px ${colors.primary}20, 0 2px 8px ${colors.shadow};
          transform: translateY(-1px);
        }

        .form-input.error {
          border-color: ${colors.error};
        }

        .form-input.disabled {
          opacity: 0.6;
          cursor: not-allowed;
          background: ${colors.backgroundSecondary};
        }

        textarea.form-input {
          resize: vertical;
          min-height: 120px;
          line-height: 1.6;
        }

        .form-error {
          display: flex;
          align-items: flex-start;
          gap: 6px;
          color: ${colors.error};
          font-size: 13px;
          margin-top: 8px;
          padding: 8px 12px;
          background: ${colors.error}10;
          border-radius: 8px;
          border: 1px solid ${colors.error}20;
        }

        .category-selector {
          position: relative;
        }

        .category-selected {
          width: 100%;
          padding: 16px 18px;
          border: 2px solid ${colors.border};
          border-radius: 14px;
          background: ${colors.background};
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: space-between;
          transition: all 0.3s ease;
          box-shadow: 0 1px 3px ${colors.shadow};
        }

        .category-selected:hover, .category-selected.open {
          border-color: ${colors.primary};
          box-shadow: 0 0 0 3px ${colors.primary}20, 0 2px 8px ${colors.shadow};
        }

        .category-selected.error {
          border-color: ${colors.error};
        }

        .category-content {
          display: flex;
          align-items: center;
          gap: 12px;
          color: ${colors.text};
          font-size: 16px;
          font-weight: 600;
        }

        .category-icon {
          font-size: 20px;
        }

        .dropdown-arrow {
          color: ${colors.textSecondary};
          transition: transform 0.3s ease;
        }

        .category-selected.open .dropdown-arrow {
          transform: rotate(180deg);
        }

        .category-dropdown {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: ${colors.surface};
          backdrop-filter: blur(10px);
          border: 2px solid ${colors.border};
          border-radius: 16px;
          margin-top: 6px;
          box-shadow: 0 12px 24px ${colors.shadowLarge};
          z-index: 20;
          max-height: min(60vh, 360px);
          overflow-y: auto;
          overflow-x: hidden;
          -webkit-overflow-scrolling: touch;
          touch-action: auto;
          overscroll-behavior: contain;
          animation: dropdownSlideIn 0.3s ease;
        }

        .category-option {
          padding: 16px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 12px;
          transition: background 0.2s ease;
          border-bottom: 1px solid ${colors.border};
          color: ${colors.text};
        }

        .category-option:last-child {
          border-bottom: none;
        }

        .category-option:hover {
          background: ${colors.backgroundSecondary};
        }

        .category-option.selected {
          background: ${colors.primary}10;
          color: ${colors.primary};
        }

        .check-mark {
          margin-left: auto;
          color: ${colors.primary};
        }

        .category-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 10;
        }

        .modal-footer {
          padding: 24px 32px;
          border-top: 1px solid ${colors.border};
          background: ${colors.backgroundSecondary};
          display: flex;
          gap: 12px;
          justify-content: flex-end;
        }

        .btn-cancel, .btn-submit {
          padding: 14px 28px;
          border-radius: 12px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          border: none;
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 140px;
          justify-content: center;
        }

        .btn-cancel {
          background: ${colors.backgroundSecondary};
          color: ${colors.textSecondary};
          border: 2px solid ${colors.border};
        }

        .btn-cancel:hover {
          background: ${colors.border};
          transform: translateY(-1px);
        }

        .btn-submit {
          background: ${
            mode === "dark"
              ? "linear-gradient(135deg, #10b981 0%, #059669 100%)"
              : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
          };
          color: white;
          box-shadow: 0 4px 12px ${colors.shadow};
        }

        .btn-submit:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px ${colors.shadowLarge};
        }

        .btn-cancel:disabled, .btn-submit:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .loading-spinner {
          width: 18px;
          height: 18px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-top: 2px solid white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slideInUp {
          from { 
            opacity: 0;
            transform: scale(0.9) translateY(20px);
          }
          to { 
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        @keyframes fadeInOnly {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes dropdownSlideIn {
          from { 
            opacity: 0;
            transform: translateY(-10px) scale(0.95);
          }
          to { 
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 640px) {
          .event-form-modal {
            margin: 10px;
            max-width: calc(100vw - 20px);
          }
          
          .modal-header, .modal-form, .modal-footer {
            padding-left: 20px;
            padding-right: 20px;
          }
          
          .modal-footer {
            flex-direction: column;
          }
          
          .btn-cancel, .btn-submit {
            width: 100%;
          }
        }
      `}</style>
    </>
  );
};

export default EventForm;
