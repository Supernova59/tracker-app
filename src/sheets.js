import { create } from 'zustand'

// Fenêtres ouvertes, de la première à la dernière. Seule celle du dessus réagit.
export const useSheets = create((set) => ({
  open: [],
  push: (id) => set((s) => ({ open: [...s.open, id] })),
  remove: (id) => set((s) => ({ open: s.open.filter((x) => x !== id) })),
}))
