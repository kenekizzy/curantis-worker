import { create } from 'zustand';

export interface AvailabilitySlot {
  dayOfWeek: number; // 0 = Sunday, 6 = Saturday
  startTime: string; // "08:00"
  endTime: string; // "18:00"
}

export interface AvailabilityBlock {
  id: string;
  startDate: string;
  endDate: string;
  reason: string | null;
}

interface AvailabilityState {
  slots: AvailabilitySlot[];
  blocks: AvailabilityBlock[];
  draftSlots: AvailabilitySlot[];
  hasChanges: boolean;
  setSlots: (slots: AvailabilitySlot[]) => void;
  setBlocks: (blocks: AvailabilityBlock[]) => void;
  updateDraft: (slots: AvailabilitySlot[]) => void;
  discardDraft: () => void;
}

// isAvailable (the pause toggle) lives on WorkerProfile server-side — it's read/written via
// useProfileQuery/useTogglePauseMutation, not tracked here. This store only owns the weekly
// slot schedule and date blocks, which the GET /availability endpoint actually returns.
export const useAvailabilityStore = create<AvailabilityState>()((set, get) => ({
  slots: [],
  blocks: [],
  draftSlots: [],
  hasChanges: false,
  setSlots: (slots) => set({ slots, draftSlots: slots, hasChanges: false }),
  setBlocks: (blocks) => set({ blocks }),
  updateDraft: (slots) => set({ draftSlots: slots, hasChanges: true }),
  discardDraft: () => set({ draftSlots: get().slots, hasChanges: false }),
}));
