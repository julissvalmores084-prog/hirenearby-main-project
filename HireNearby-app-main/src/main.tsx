import { createRoot } from "react-dom/client";
import App from "./app/App.tsx";
import "./styles/index.css";
import { initCapacitorNative } from "./capacitor/nativeInit";

void initCapacitorNative();

createRoot(document.getElementById("root")!).render(<App />);
  