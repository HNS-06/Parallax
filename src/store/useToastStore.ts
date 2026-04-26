import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  title?: string;
  duration?: number;
}

interface ToastState {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],

  addToast: (toast) => {
    const id = Math.random().toString(36).substring(7);
    const duration = toast.duration ?? 4000;

    set((state) => ({
      toasts: [...state.toasts, { ...toast, id }],
    }));

    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }));
    }, duration);
  },

  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));

// Convenience helper
export const toast = {
  success: (message: string, title?: string) =>
    useToastStore.getState().addToast({ message, type: 'success', title }),
  error: (message: string, title?: string) =>
    useToastStore.getState().addToast({ message, type: 'error', title }),
  info: (message: string, title?: string) =>
    useToastStore.getState().addToast({ message, type: 'info', title }),
  warning: (message: string, title?: string) =>
    useToastStore.getState().addToast({ message, type: 'warning', title }),
};
