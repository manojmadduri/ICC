import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import './index.css'
import { toast } from '@/components/ui/use-toast'
import { ToastAction } from '@/components/ui/toast'

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);

// Register Service Worker (avoid on auth screens)
(function registerSW() {
  try {
    const isAuthPage = window.location.pathname.startsWith('/auth');
    const isSecure = window.location.protocol === 'https:' || window.location.hostname === 'localhost';
    if (!('serviceWorker' in navigator) || !isSecure || isAuthPage) return;

    // Register asap after first paint
    requestAnimationFrame(() => {
      navigator.serviceWorker.register('/service-worker.js').then((registration) => {
        const showUpdateToast = () => {
          toast({
            title: 'New version ready',
            description: 'Refresh to get the latest updates.',
            action: (
              <ToastAction
                altText="Refresh"
                onClick={() => registration.waiting?.postMessage({ type: 'SKIP_WAITING' })}
              >
                Refresh
              </ToastAction>
            ),
          });
        };

        if (registration.waiting) {
          showUpdateToast();
        }

        registration.addEventListener('updatefound', () => {
          const newSW = registration.installing;
          if (!newSW) return;
          newSW.addEventListener('statechange', () => {
            if (newSW.state === 'installed' && navigator.serviceWorker.controller) {
              showUpdateToast();
            }
          });
        });

        navigator.serviceWorker.addEventListener('controllerchange', () => {
          window.location.reload();
        });
      }).catch((e) => {
        console.warn('[SW] registration failed', e);
      });
    });

    // Online/offline toasts
    window.addEventListener('offline', () => {
      toast({ title: 'You are offline', description: 'Read-only mode enabled.' });
    });
    window.addEventListener('online', () => {
      toast({ title: 'Back online', description: 'Refreshing data…' });
      // Optionally ping SW for a sync
      navigator.serviceWorker.controller?.postMessage?.({ type: 'SYNC' });
    });
  } catch (e) {
    // no-op
  }
})();
