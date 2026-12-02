/// <reference types="vite/client" />

const isDev = import.meta.env.DEV;
const env = isDev ? 'development' : 'production';

export const logger = {
  debug: (...args: any[]) => isDev && console.debug(`[${env}]`, ...args),
  info: (...args: any[]) => console.info(`[${env}]`, ...args),
  warn: (...args: any[]) => console.warn(`[${env}]`, ...args),
  error: (...args: any[]) => console.error(`[${env}]`, ...args),
};
