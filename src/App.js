import React, { useEffect } from "react";
import { AppProvider } from "./context/AppContext";
import { EventsProvider } from "./context/EventsContext";
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import EventListScreen from "./screens/EventListScreen";

const ThemeToggle = () => {
  const { theme, toggleTheme, isTransitioning } = useTheme();
};

const AppContent = () => {
  const { theme, isTransitioning } = useTheme();
  const palette = {
    light: { background: "#ffffff", text: "#1f2937", primary: "#3b82f6" },
    dark: { background: "#111827", text: "#f9fafb", primary: "#60a5fa" },
  };
  const currentColors = palette[theme] || palette.light;

  useEffect(() => {
    const body = document.body;
    body.style.backgroundColor = currentColors.background;
    body.style.color = currentColors.text;
    body.style.transition = "background-color 0.3s ease, color 0.3s ease";
    body.style.filter = "";
    body.style.transform = "";
  }, [theme, currentColors]);

  const appContainerStyle = {
    minHeight: "100vh",
    backgroundColor: currentColors.background,
    color: currentColors.text,
    transition: "all 0.3s ease",
    position: "relative",
    overflow: "visible",
  };

  const contentWrapperStyle = {
    position: "relative",
    zIndex: 1,
    minHeight: "auto",
    transition: "all 0.3s ease",
    transform: isTransitioning ? "scale(0.98)" : "none",
    opacity: isTransitioning ? 0.92 : 1,
  };
  const backgroundElements = null;

  return (
    <div style={appContainerStyle}>
      {backgroundElements}
      <ThemeToggle />
      <div style={contentWrapperStyle}>
        <EventListScreen />
      </div>

      <style>{`
        @keyframes float-0 {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          33% { transform: translate(30px, -30px) rotate(120deg); }
          66% { transform: translate(-20px, 20px) rotate(240deg); }
        }
        @keyframes float-1 {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          33% { transform: translate(-25px, -35px) rotate(120deg); }
          66% { transform: translate(25px, 25px) rotate(240deg); }
        }
        @keyframes float-2 {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          33% { transform: translate(35px, 20px) rotate(120deg); }
          66% { transform: translate(-30px, -25px) rotate(240deg); }
        }
        @keyframes float-3 {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          33% { transform: translate(-20px, 35px) rotate(120deg); }
          66% { transform: translate(20px, -20px) rotate(240deg); }
        }
        @keyframes float-4 {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          33% { transform: translate(25px, -25px) rotate(120deg); }
          66% { transform: translate(-35px, 30px) rotate(240deg); }
        }
        @keyframes float-5 {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          33% { transform: translate(-30px, -20px) rotate(120deg); }
          66% { transform: translate(30px, 35px) rotate(240deg); }
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes slideInUp {
          from { transform: translateY(30px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes slideInDown {
          from { transform: translateY(-30px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleIn {
          to { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

const App = () => {
  return (
    <ThemeProvider>
      <EventsProvider>
        <AppProvider>
          <AppContent />
        </AppProvider>
      </EventsProvider>
    </ThemeProvider>
  );
};

export default App;
