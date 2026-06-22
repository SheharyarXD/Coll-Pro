import * as React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "./styles/SipClient.module.css";
import { BrowserRouter } from "react-router-dom";
import { syncInitService } from "./services/syncInitService";
import { io } from "socket.io-client";


const basename = import.meta.env.BASE_URL;

// Initialize sync service
// syncInitService.initialize({
//   userId: 'app-user-' + Date.now(),
//   userName: 'App User',
//   enableWebSocket: false, // Disabled for demo - enable when you have a WebSocket server
//   enableSSE: false, // Disabled for demo - enable when you have an SSE server
//   enableOfflineSync: true,
//   autoSync: true,
//   syncInterval: 30000,
//   debug: true
// }).catch(error => {
//   console.error('Failed to initialize sync service:', error);
// });

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element not found");
}

ReactDOM.createRoot(rootElement).render(
  // <React.StrictMode>
  <BrowserRouter basename={basename}>
    <App />
  </BrowserRouter>,
  // </React.StrictMode>,
);

window.onerror = function (message, source, lineno, colno, error) {
  console.error("Global error handler caught an error:");
  console.error("Message:", message);
  console.error("Source:", source);
  console.error("Line number:", lineno);
  console.error("Column number:", colno);
  console.error("Error object:", error);
  return true;
};
