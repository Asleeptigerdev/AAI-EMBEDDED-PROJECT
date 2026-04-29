import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Default to dark mode for the premium dark experience
document.documentElement.classList.add("dark");

createRoot(document.getElementById("root")!).render(<App />);
