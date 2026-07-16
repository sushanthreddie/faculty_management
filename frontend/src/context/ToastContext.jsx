import { createContext, useContext, useCallback, useState, useRef } from 'react';
import { IconCheckCircle, IconErrorCircle, IconWarning, IconInfoCircle } from '../components/Icons';

const ToastContext = createContext(null);

const ICONS = {
  success: IconCheckCircle,
  error: IconErrorCircle,
  warning: IconWarning,
  info: IconInfoCircle,
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const idRef = useRef(0);

  const showToast = useCallback((title, message, type = 'info') => {
    const id = ++idRef.current;
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="toast-container">
        {toasts.map((t) => {
          const ToastIcon = ICONS[t.type] || ICONS.info;
          return (
          <div key={t.id} className={`toast ${t.type}`}>
            <div className="toast-icon"><ToastIcon /></div>
            <div className="toast-content">
              <div className="toast-title">{t.title}</div>
              <div className="toast-message">{t.message}</div>
            </div>
          </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
