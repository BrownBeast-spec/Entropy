import React from "react";
import ReactDOM from "react-dom/client";
import "@/index.css";
import App from "@/App";
import { installConsoleFilter } from "@/utils/logger";

// Install console filtering to suppress browser extension noise
installConsoleFilter();

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
