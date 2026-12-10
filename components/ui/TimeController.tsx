'use client';

import { useEffect } from 'react';
import { useTimeStore } from '@/lib/timeStore';

export default function TimeController() {
    const {
        currentYear, isPlaying, playbackSpeed,
        play, pause, setSpeed, jumpToYear, tick,
    } = useTimeStore();

    useEffect(() => {
        if (!isPlaying) return;
        const interval = setInterval(tick, 1000);
        return () => clearInterval(interval);
    }, [isPlaying, tick]);

    return (
        <div className="fixed bottom-0 left-0 w-full bg-slate-950 border-t border-slate-800 p-3 md:p-4 font-mono text-xs z-50 flex items-center justify-between gap-3 md:gap-6">
            <div className="flex items-center gap-3 md:gap-4 shrink-0">
                <button
                    type="button"
                    onClick={isPlaying ? pause : play}
                    aria-label={isPlaying ? 'Pause timeline' : 'Play timeline'}
                    className="w-10 h-10 border border-cyan-500 bg-cyan-950/30 text-cyan-400 hover:bg-cyan-900 flex items-center justify-center transition-colors"
                >
                    {isPlaying ? 'Ⅱ' : '▶'}
                </button>
                <div className="text-slate-500 flex flex-col">
                    <label htmlFor="timeline-speed" className="text-[10px] tracking-widest mb-1">SCALE</label>
                    <select
                        id="timeline-speed"
                        value={playbackSpeed}
                        onChange={(event) => setSpeed(event.target.value as typeof playbackSpeed)}
                        className="bg-slate-900 border border-slate-700 text-slate-300 outline-none p-1"
                    >
                        <option value="REALTIME">REALTIME</option>
                        <option value="DAY">DAY</option>
                        <option value="MONTH">MONTH</option>
                        <option value="YEAR">YEAR</option>
                        <option value="DECADE">DECADE</option>
                    </select>
                </div>
            </div>

            <div className="flex-1 min-w-0 flex flex-col items-center group">
                <div className="text-cyan-400 font-bold text-lg mb-1 tracking-widest tabular-nums">
                    {Math.floor(currentYear)}
                </div>
                <div className="flex items-center w-full gap-2 md:gap-4">
                    <span className="text-slate-600 hidden sm:inline">1957</span>
                    <input
                        aria-label="Timeline year"
                        type="range"
                        min="1957"
                        max="2026"
                        step="0.01"
                        value={currentYear}
                        onChange={(event) => jumpToYear(Number(event.target.value))}
                        className="flex-1 accent-cyan-500 cursor-ew-resize h-1 bg-slate-800 appearance-none"
                    />
                    <span className="text-slate-600 hidden sm:inline">2026</span>
                </div>
            </div>

            <div className="text-right flex flex-col shrink-0">
                <span className="text-slate-500 text-[10px] tracking-widest mb-1">STATUS</span>
                <span className={isPlaying ? 'text-emerald-500 animate-pulse' : 'text-amber-500'}>
                    {isPlaying ? 'RUNNING' : 'PAUSED'}
                </span>
            </div>
        </div>
    );
}
