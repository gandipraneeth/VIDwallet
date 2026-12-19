import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { AppProvider } from "./context/AppContext";

// Set dark mode as default
document.documentElement.classList.remove('light');
document.documentElement.classList.add('dark');
localStorage.setItem('vid-theme', 'dark');

createRoot(document.getElementById("root")!).render(
  <AppProvider>
    <App />
  </AppProvider>
);
