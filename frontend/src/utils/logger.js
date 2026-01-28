/**
 * Production-ready logging utility
 * Filters out browser extension noise and provides clean console output
 */

const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const IS_DEV = process.env.NODE_ENV === 'development';

// Patterns to filter out (browser extension noise, etc.)
const NOISE_PATTERNS = [
  /React DevTools/i,
  /moz-extension/i,
  /chrome-extension/i,
  /WebSocket.*ws:\/\/localhost:3000/i,
  /CSS styles.*cross-origin stylesheet/i,
  /SecurityError.*CSSStyleSheet/i,
  /grammarly/i,
  /Phantom.*error updating cache/i,
  /mozInputSource is deprecated/i,
  /Request for font.*blocked at visibility level/i,
  /Receiving end does not exist/i
];

/**
 * Check if a message should be filtered
 */
function shouldFilter(message) {
  if (!message) return false;
  
  const msgStr = String(message);
  return NOISE_PATTERNS.some(pattern => pattern.test(msgStr));
}

/**
 * Wrap console methods to filter noise
 */
const originalConsole = {
  log: console.log,
  warn: console.warn,
  error: console.error,
  info: console.info,
  debug: console.debug
};

/**
 * Filtered console methods
 */
export const logger = {
  log: (...args) => {
    if (IS_PRODUCTION) return; // Suppress all logs in production
    if (shouldFilter(args[0])) return;
    originalConsole.log(...args);
  },
  
  warn: (...args) => {
    if (shouldFilter(args[0])) return;
    originalConsole.warn(...args);
  },
  
  error: (...args) => {
    if (shouldFilter(args[0])) return;
    originalConsole.error(...args);
  },
  
  info: (...args) => {
    if (IS_PRODUCTION) return; // Suppress info in production
    if (shouldFilter(args[0])) return;
    originalConsole.info(...args);
  },
  
  debug: (...args) => {
    if (!IS_DEV) return; // Only show debug in development
    if (shouldFilter(args[0])) return;
    originalConsole.debug(...args);
  },
  
  // Always log critical errors (can't be filtered)
  critical: (...args) => {
    originalConsole.error('[CRITICAL]', ...args);
  },
  
  // Production-safe logging (shows in production)
  production: (...args) => {
    originalConsole.log(...args);
  }
};

/**
 * Install global console filtering
 * Call this early in your app initialization
 */
export function installConsoleFilter() {
  if (IS_PRODUCTION) {
    // In production, replace console methods with filtered versions
    console.log = logger.log;
    console.info = logger.info;
    console.debug = logger.debug;
    console.warn = logger.warn;
    console.error = logger.error;
    
    console.log('Console filtering enabled for production');
  } else if (IS_DEV) {
    // In development, just filter noise
    const filterWrapper = (originalMethod) => (...args) => {
      if (!shouldFilter(args[0])) {
        originalMethod(...args);
      }
    };
    
    console.log = filterWrapper(originalConsole.log);
    console.warn = filterWrapper(originalConsole.warn);
    console.error = filterWrapper(originalConsole.error);
    console.info = filterWrapper(originalConsole.info);
  }
}

/**
 * Restore original console (for debugging)
 */
export function restoreConsole() {
  console.log = originalConsole.log;
  console.warn = originalConsole.warn;
  console.error = originalConsole.error;
  console.info = originalConsole.info;
  console.debug = originalConsole.debug;
}

export default logger;
