import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import './ui/styles.css';

createRoot(document.getElementById('root')!).render(<App />);

// The single-file preview has no service worker; the installable build does.
if (import.meta.env.MODE !== 'single') void import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true }));
