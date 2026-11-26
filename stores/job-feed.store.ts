import { create } from 'zustand';

interface JobFeedState {
  selectedJobId: string | null;
  selectJob: (id: string | null) => void;
}

export const useJobFeedStore = create<JobFeedState>()((set) => ({
  selectedJobId: null,
  selectJob: (id) => set({ selectedJobId: id }),
}));
