import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { ToastItem } from '@/types/erp';
import { createId } from '@/utils/formatters';

export interface ToastState {
  toasts: ToastItem[];
}

export interface ToastActions {
  pushToast: (toast: Omit<ToastItem, 'id'>) => string;
  dismissToast: (id: string) => void;
  clearToasts: () => void;
}

export type ToastStore = ToastState & ToastActions;

export const useToastStore = create<ToastStore>()(
  subscribeWithSelector((set) => ({
    toasts: [],
    pushToast: (toast) => {
      const id = createId('toast');
      const durationMs = toast.durationMs ?? 3200;
      set((state) => ({
        toasts: [...state.toasts.slice(-4), { ...toast, id, durationMs }],
      }));
      if (durationMs > 0 && typeof window !== 'undefined') {
        window.setTimeout(() => {
          set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
        }, durationMs);
      }
      return id;
    },
    dismissToast: (id) =>
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
    clearToasts: () => set({ toasts: [] }),
  }))
);

export const notify = {
  success: (title: string, description?: string) =>
    useToastStore.getState().pushToast({ tone: 'success', title, description }),
  error: (title: string, description?: string) =>
    useToastStore.getState().pushToast({ tone: 'error', title, description }),
  warning: (title: string, description?: string) =>
    useToastStore.getState().pushToast({ tone: 'warning', title, description }),
  info: (title: string, description?: string) =>
    useToastStore.getState().pushToast({ tone: 'info', title, description }),
};
