import https from "https";
import http from "http";

/**
 * Periodically pings the server's own health endpoint to keep it awake.
 * Useful for free-tier hosting services like Render or Heroku.
 * @param {string} url - The health check URL to ping.
 * @param {number} intervalMinutes - Interval between pings in minutes.
 */
export const startKeepAlive = (url, intervalMinutes = 10) => {
  if (!url) {
    console.warn("⚠️ Keep-Alive: No URL provided, skipping...");
    return;
  }

  console.log(`📡 Keep-Alive: Starting pings to ${url} every ${intervalMinutes} minutes`);

  setInterval(() => {
    const protocol = url.startsWith("https") ? https : http;
    
    protocol.get(url, (res) => {
      console.log(`💓 Keep-Alive Ping: ${res.statusCode} at ${new Date().toISOString()}`);
    }).on("error", (err) => {
      console.error("❌ Keep-Alive Error:", err.message);
    });
  }, intervalMinutes * 60 * 1000);
};
