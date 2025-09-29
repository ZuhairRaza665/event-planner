import React, { useState, useEffect } from "react";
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
  border: mode === "dark" ? "#374151" : "#e5e7eb",
  shadow: mode === "dark" ? "rgba(0,0,0,0.3)" : "rgba(0,0,0,0.1)",
  shadowLarge: mode === "dark" ? "rgba(0,0,0,0.5)" : "rgba(0,0,0,0.15)",
  primary: mode === "dark" ? "#10b981" : "#3b82f6",
  error: "#ef4444",
});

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
      const y = Math.abs(parseInt((prevBodyTop || "0").replace("px", ""), 10)) || scrollY;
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

const EventPreview = ({ event }) => {
  if (!event) return null;

  const eventDate = new Date(event.date);
  const formatDate = (date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case "work":
        return "💼";
      case "personal":
        return "🏠";
      case "other":
        return "📌";
      default:
        return "📌";
    }
  };

  return (
    <div className="event-preview">
      <div className="event-title">
        <span>📅</span>
        <span>{event.title}</span>
      </div>
      <div className="event-meta">
        <span>🕐 {formatDate(eventDate)}</span>
        <span className="event-category">
          {getCategoryIcon(event.category)} {event.category}
        </span>
      </div>
      {event.description && (
        <div className="event-description">"{event.description}"</div>
      )}
    </div>
  );
};

const LoadingSpinner = () => <div className="loading-spinner" />;

const DeleteConfirm = ({ event, isOpen, onClose, onConfirm, loading }) => {
  const { theme: mode } = useTheme();
  const colors = createColors(mode);
  const [step, setStep] = useState(0);
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    if (isOpen) {
      setStep(0);
      setCountdown(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (step === 1 && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [step, countdown]);

  const handleFirstConfirm = () => {
    setStep(1);
    setCountdown(3);
  };

  const handleFinalConfirm = () => {
    if (countdown > 0) return;
    onConfirm();
  };

  if (!isOpen) return null;

  return (
    <>
      <ModalBackdrop isOpen={isOpen} onClose={onClose}>
        <div
          className={`delete-confirm-modal ${mode}`}
          onClick={(e) => e.stopPropagation()}
        >
          <button className="close-button" onClick={onClose} disabled={loading}>
            ×
          </button>
          <div className="modal-header">
            <div className="warning-icon">⚠️</div>
            <h2 className="modal-title">
              {step === 0 ? "Delete Event?" : "Are You Sure?"}
            </h2>
            <p className="modal-subtitle">
              {step === 0
                ? "This action cannot be undone"
                : "Last chance to cancel"}
            </p>
          </div>
          <div className="modal-body">
            <div className="warning-message">
              {step === 0
                ? "You are about to permanently delete this event:"
                : "This will permanently remove the event from your calendar."}
            </div>

            {step === 1 && (
              <div className="danger-warning">
                🚨 This action is irreversible!
              </div>
            )}

            <EventPreview event={event} />
          </div>
          <div className="modal-footer">
            <button className="btn-cancel" onClick={onClose} disabled={loading}>
              🔒 Keep Event
            </button>
            <button
              className={`btn-delete ${step === 1 ? "final" : ""}`}
              onClick={step === 0 ? handleFirstConfirm : handleFinalConfirm}
              disabled={loading || (step === 1 && countdown > 0)}
            >
              {loading ? (
                <>
                  <LoadingSpinner />
                  Deleting...
                </>
              ) : step === 0 ? (
                "⚠️ Yes, Delete"
              ) : countdown > 0 ? (
                `🕐 Wait ${countdown}s`
              ) : (
                "🗑️ Delete Forever"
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
          overscroll-behavior: none;
          touch-action: none;
        }
        .delete-confirm-modal {
          background: ${colors.surface};
          backdrop-filter: blur(10px);
          border-radius: 24px;
          width: 100%;
          max-width: 480px;
          max-height: calc(100vh - 40px);
          overflow: hidden;
          box-shadow: 0 25px 50px ${colors.shadowLarge};
          border: 2px solid ${colors.error}40;
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          z-index: 1001;
          display: flex;
          flex-direction: column;
          animation: fadeInOnly 0.18s ease-out;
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
          text-align: center;
          border-bottom: 1px solid ${colors.border};
          background: linear-gradient(135deg, ${colors.error}10, transparent);
        }

        .warning-icon {
          font-size: 60px;
          margin-bottom: 16px;
          animation: warningBounce 0.6s ease-out;
        }

        .modal-title {
          font-size: 24px;
          font-weight: 800;
          margin: 0 0 8px 0;
          background: linear-gradient(135deg, #f87171 0%, #ef4444 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .modal-subtitle {
          color: ${colors.textSecondary};
          font-size: 16px;
          margin: 0;
        }
        .modal-body {
          padding: 24px 32px 32px 32px;
          flex: 1;
          overflow: auto;
        }

        .warning-message {
          text-align: center;
          font-size: 16px;
          color: ${colors.text};
          font-weight: 500;
          margin-bottom: 16px;
        }

        .danger-warning {
          background: #fef2f2;
          color: ${colors.error};
          font-weight: 600;
          padding: 12px;
          border-radius: 8px;
          border: 1px solid ${colors.error}40;
          text-align: center;
          margin-bottom: 20px;
          animation: pulse 2s infinite;
        }

        /* Event Preview */
        .event-preview {
          background: ${colors.backgroundSecondary};
          border: 2px solid ${colors.border};
          border-radius: 12px;
          padding: 16px;
          animation: slideInLeft 0.5s ease-out 0.2s both;
        }

        .event-title {
          font-size: 16px;
          font-weight: 600;
          color: ${colors.text};
          margin-bottom: 8px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .event-meta {
          font-size: 14px;
          color: ${colors.textSecondary};
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 8px;
        }

        .event-category {
          font-size: 12px;
          padding: 2px 8px;
          border-radius: 10px;
          background: ${colors.primary}20;
          color: ${colors.primary};
          font-weight: 600;
        }

        .event-description {
          font-size: 13px;
          color: ${colors.textSecondary};
          font-style: italic;
          line-height: 1.4;
        }
        .modal-footer {
          padding: 24px 32px;
          border-top: 1px solid ${colors.border};
          background: ${colors.backgroundSecondary};
          display: flex;
          gap: 12px;
          justify-content: flex-end;
        }
        .btn-cancel, .btn-delete {
          padding: 14px 28px;
          border-radius: 12px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          border: none;
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: 140px;
          justify-content: center;
        }

        .btn-cancel {
          background: ${colors.backgroundSecondary};
          color: ${colors.text};
          border: 2px solid ${colors.border};
        }

        .btn-cancel:hover {
          background: ${colors.border};
          transform: translateY(-1px);
        }

        .btn-delete {
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
          color: white;
          box-shadow: 0 4px 12px ${colors.shadow};
        }

        .btn-delete.final {
          background: linear-gradient(135deg, #f87171 0%, #ef4444 100%);
        }

        .btn-delete:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px ${colors.shadowLarge};
        }

        .btn-cancel:disabled, .btn-delete:disabled {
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

        @keyframes slideInLeft {
          from { 
            opacity: 0;
            transform: translateX(-20px);
          }
          to { 
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes warningBounce {
          0% { transform: scale(0.8) rotate(-10deg); }
          50% { transform: scale(1.1) rotate(5deg); }
          100% { transform: scale(1) rotate(0deg); }
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        /* Responsive */
        @media (max-width: 640px) {
          .delete-confirm-modal {
            margin: 10px;
            max-width: calc(100vw - 20px);
          }
          
          .modal-header, .modal-body, .modal-footer {
            padding-left: 20px;
            padding-right: 20px;
          }
          
          .modal-footer {
            flex-direction: column;
          }
          
          .btn-cancel, .btn-delete {
            width: 100%;
          }
        }
      `}</style>
    </>
  );
};

export default DeleteConfirm;
