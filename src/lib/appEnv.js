// Which build this is. Set VITE_APP_ENV=production only for the real launch (live backend, Cloud Storage on):
// it hides the "Development version" notes meant for the test system.
export const IS_PRODUCTION = import.meta.env?.VITE_APP_ENV === 'production';
