import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext({ addToast: () => {} });

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((message, type = 'info', duration = 3800) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    if (duration > 0) {
      setTimeout(() => removeToast(id), duration);
    }
  }, [removeToast]);

  const iconMap = {
    success: <CheckCircle2 size={18} className="text-[#299D69] shrink-0" />,
    error: <AlertCircle size={18} className="text-[#D95B63] shrink-0" />,
    warning: <AlertTriangle size={18} className="text-[#D99A3D] shrink-0" />,
    info: <Info size={18} className="text-[#4056A1] dark:text-[#8F9FE8] shrink-0" />,
  };

  const borderMap = {
    success: 'border-l-4 border-l-[#299D69]',
    error: 'border-l-4 border-l-[#D95B63]',
    warning: 'border-l-4 border-l-[#D99A3D]',
    info: 'border-l-4 border-l-[#4056A1] dark:border-l-[#8F9FE8]',
  };

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role="alert"
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl bg-[var(--bg-surface-elevated)] text-[var(--text-primary)] border border-[var(--border-color)] shadow-elevated transition-all ${borderMap[t.type] || borderMap.info}`}
          >
            {iconMap[t.type] || iconMap.info}
            <p className="text-sm font-medium flex-1 leading-snug">{t.message}</p>
            <button
              onClick={() => removeToast(t.id)}
              aria-label="Cerrar notificación"
              className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-0.5 rounded"
            >
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
