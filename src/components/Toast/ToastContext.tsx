import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { css, cva } from '../../../styled-system/css';

interface Toast {
  id: number;
  message: string;
  type: 'error' | 'success';
}

interface ToastContextType {
  showToast: (message: string, type?: 'error' | 'success') => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

const toastRecipe = cva({
  base: {
    padding: '16px 24px',
    borderRadius: '8px',
    color: 'white',
    fontWeight: 500,
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
    animation: 'slideIn 0.3s ease-out forwards',
  },
  variants: {
    type: {
      error: { backgroundColor: '#ef4444' },
      success: { backgroundColor: '#10b981' }
    }
  }
});

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = (message: string, type: 'error' | 'success' = 'error') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className={css({
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        zIndex: 9999
      })}>
        {toasts.map((toast) => (
          <div key={toast.id} className={toastRecipe({ type: toast.type })}>
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
};
