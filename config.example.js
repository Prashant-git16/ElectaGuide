/**
 * @fileoverview config.example.js - Configuration template for ElectaGuide
 * Copy this file to config.js and fill in your API keys.
 * NEVER commit config.js to version control – it is gitignored.
 */

/**
 * ElectaGuide configuration object.
 * All keys are required for full functionality.
 * The app degrades gracefully when keys are missing.
 * @global
 */
window.ELECTAGUIDE_CONFIG = {

  /**
   * Google Gemini API Key
   * Get yours at: https://aistudio.google.com/app/apikey
   * Required for: AI chat assistant
   * WARNING: For production, use PROXY_URL instead to avoid exposing key client-side.
   */
  GEMINI_API_KEY: 'YOUR_GEMINI_API_KEY_HERE',

  /**
   * Google Maps JavaScript API Key
   * Get yours at: https://console.cloud.google.com/apis/credentials
   * Enable: Maps JavaScript API, Places API, Geocoding API
   * Required for: Polling Station Finder map
   */
  MAPS_API_KEY: 'YOUR_MAPS_API_KEY_HERE',

  /**
   * Google OAuth 2.0 Client ID
   * Get yours at: https://console.cloud.google.com/apis/credentials
   * Type: Web application
   * Authorized origins: http://localhost:8080 (dev) + your production URL
   * Required for: Google Sign-In, Calendar integration
   */
  OAUTH_CLIENT_ID: 'YOUR_OAUTH_CLIENT_ID.apps.googleusercontent.com',

  /**
   * Google Analytics 4 Measurement ID
   * Get yours at: https://analytics.google.com
   * Format: G-XXXXXXXXXX
   * Required for: Usage analytics (GDPR consent required)
   */
  GA_MEASUREMENT_ID: 'G-XXXXXXXXXX',

  /**
   * Optional: Backend proxy URL for Gemini API calls.
   * If provided, Gemini requests are routed through this URL instead of
   * calling the Gemini API directly (recommended for production).
   * Your proxy must forward requests to the Gemini API with the API key.
   * Leave empty string '' to call Gemini API directly (dev only).
   */
  PROXY_URL: '',
};
