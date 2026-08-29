import { create } from 'zustand';

type UiState = {
  selectedDayId: string | null;
  setSelectedDayId: (id: string) => void;
  openCards: Record<string, boolean>;
  toggleCard: (id: string) => void;
  completedOverlayTitle: string | null;
  setCompletedOverlayTitle: (t: string | null) => void;
};

export const useUiStore = create<UiState>((set) => ({
  selectedDayId: null,
  setSelectedDayId: (id) => set({ selectedDayId: id }),
  openCards: {},
  toggleCard: (id) => set((s) => ({ openCards: { ...s.openCards, [id]: !s.openCards[id] } })),
  completedOverlayTitle: null,
  setCompletedOverlayTitle: (t) => set({ completedOverlayTitle: t }),
}));
