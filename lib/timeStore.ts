import { create } from 'zustand';

export type PlaybackSpeed = 'REALTIME' | 'DAY' | 'MONTH' | 'YEAR' | 'DECADE';

interface TimeState {
    currentYear: number;
    isPlaying: boolean;
    playbackSpeed: PlaybackSpeed;
    play: () => void;
    pause: () => void;
    setSpeed: (speed: PlaybackSpeed) => void;
    jumpToYear: (year: number) => void;
    tick: () => void;
}

const MIN_YEAR = 1957;
const MAX_YEAR = 2026;

// Each UI tick represents this much historical time.
const YEAR_INCREMENT: Record<PlaybackSpeed, number> = {
    REALTIME: 1 / (365 * 24),
    DAY: 1 / 365,
    MONTH: 1 / 12,
    YEAR: 1,
    DECADE: 10,
};

export const useTimeStore = create<TimeState>((set, get) => ({
    currentYear: MAX_YEAR,
    isPlaying: false,
    playbackSpeed: 'YEAR',
    play: () => {
        if (get().currentYear >= MAX_YEAR) set({ currentYear: MIN_YEAR, isPlaying: true });
        else set({ isPlaying: true });
    },
    pause: () => set({ isPlaying: false }),
    setSpeed: (speed) => set({ playbackSpeed: speed }),
    jumpToYear: (year) => set({
        currentYear: Number.isFinite(year) ? Math.max(MIN_YEAR, Math.min(MAX_YEAR, year)) : MIN_YEAR,
    }),
    tick: () => {
        const { currentYear, isPlaying, playbackSpeed } = get();
        if (!isPlaying) return;

        const nextYear = currentYear + YEAR_INCREMENT[playbackSpeed];
        if (nextYear >= MAX_YEAR) {
            set({ currentYear: MAX_YEAR, isPlaying: false });
        } else {
            set({ currentYear: nextYear });
        }
    },
}));
