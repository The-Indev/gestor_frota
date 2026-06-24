import { create } from 'zustand'

let id = 0

export const useToast = create((set, get) => ({
  toasts: [],
  push: (toast) => {
    const tid = ++id
    set({ toasts: [...get().toasts, { id: tid, kind: 'info', ...toast }] })
    setTimeout(() => {
      set({ toasts: get().toasts.filter((t) => t.id !== tid) })
    }, toast.duration ?? 2800)
  },
  success: (message) => get().push({ kind: 'success', message }),
  error: (message) => get().push({ kind: 'error', message }),
}))
