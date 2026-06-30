type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const currentLevel =
  (import.meta.env.VITE_LOG_LEVEL as LogLevel) ||
  (import.meta.env.MODE === 'development' ? 'debug' : 'error');

const shouldLog = (level: LogLevel) => {
  return LOG_LEVELS[level] >= LOG_LEVELS[currentLevel];
};

const formatMessage = (
  level: LogLevel,
  message: string,
  context?: string
) => {
  const timestamp = new Date().toISOString();
  return `[${timestamp}] [${level.toUpperCase()}]${
    context ? ` [${context}]` : ''
  } ${message}`;
};

const logger = {
  debug: (message: string, context?: string, ...args: unknown[]) => {
    if (shouldLog('debug')) {
      console.debug(formatMessage('debug', message, context), ...args);
    }
  },

  info: (message: string, context?: string, ...args: unknown[]) => {
    if (shouldLog('info')) {
      console.info(formatMessage('info', message, context), ...args);
    }
  },

  warn: (message: string, context?: string, ...args: unknown[]) => {
    if (shouldLog('warn')) {
      console.warn(formatMessage('warn', message, context), ...args);
    }
  },

  error: (message: string, context?: string, ...args: unknown[]) => {
    if (shouldLog('error')) {
      console.error(formatMessage('error', message, context), ...args);
    }
  },
};

export default logger;
