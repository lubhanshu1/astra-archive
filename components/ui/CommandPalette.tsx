'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter, usePathname } from 'next/navigation';

interface CommandAction {
    id: string;
    label: string;
    category: 'NAVIGATION' | 'ARTIFACT' | 'TIMELINE' | 'SYSTEM';
    keywords: string[];
    execute: (locale: string, router: ReturnType<typeof useRouter>) => void;
    hint?: string;
}

const COMMAND_REGISTRY: CommandAction[] = [
    { id: 'nav-archive', label: 'Access Artifact Archive', category: 'NAVIGATION', keywords: ['archive', 'database', 'artifacts', 'catalog', 'records'], execute: (locale, router) => router.push(`/${locale}/archive`), hint: '/archive' },
    { id: 'nav-missions', label: 'Launch Mission Control', category: 'NAVIGATION', keywords: ['mission', 'control', 'operations', 'flights'], execute: (locale, router) => router.push(`/${locale}/missions`), hint: '/missions' },
    { id: 'nav-discoveries', label: 'Open Discovery Board & Research Workspace', category: 'NAVIGATION', keywords: ['discover', 'board', 'notes', 'workspace', 'research', 'export'], execute: (locale, router) => router.push(`/${locale}/discoveries`), hint: '/discoveries' },
    { id: 'nav-lab', label: 'Initialize WebGL Engineering Lab', category: 'NAVIGATION', keywords: ['lab', 'engineering', 'simulation', '3d', 'webgl', 'render'], execute: (locale, router) => router.push(`/${locale}/lab`), hint: '/lab' },
    { id: 'nav-timeline', label: 'Inspect Global Mission Chronology', category: 'NAVIGATION', keywords: ['timeline', 'chronology', 'history', 'dates', 'era'], execute: (locale, router) => router.push(`/${locale}/timeline`), hint: '/timeline' },
    { id: 'artifact-voyager', label: 'Inspect Deep Space Probe: Voyager 1', category: 'ARTIFACT', keywords: ['voyager', 'voyager 1', 'interstellar', 'golden record', 'probe'], execute: (locale, router) => router.push(`/${locale}/artifacts/voyager-1`), hint: 'Voyager 1' },
    { id: 'artifact-jwst', label: 'Inspect Optical Payload: James Webb Space Telescope', category: 'ARTIFACT', keywords: ['jwst', 'webb', 'james webb', 'infrared', 'telescope'], execute: (locale, router) => router.push(`/${locale}/artifacts/jwst`), hint: 'JWST' },
    { id: 'artifact-hubble', label: 'Inspect Orbital Observatory: Hubble Space Telescope', category: 'ARTIFACT', keywords: ['hubble', 'hst', 'telescope', 'optical'], execute: (locale, router) => router.push(`/${locale}/artifacts/hubble`), hint: 'Hubble' },
    { id: 'timeline-apollo11', label: 'Jump to Lunar Landing: Apollo 11 (July 20, 1969)', category: 'TIMELINE', keywords: ['1969', 'apollo', 'apollo 11', 'moon', 'armstrong', 'lunar landing'], execute: (locale, router) => router.push(`/${locale}/timeline?date=1969-07-20`), hint: '?date=1969-07-20' },
    { id: 'timeline-sputnik', label: 'Jump to Space Age Dawn: Sputnik 1 (October 4, 1957)', category: 'TIMELINE', keywords: ['1957', 'sputnik', 'sputnik 1', 'first satellite', 'orbit'], execute: (locale, router) => router.push(`/${locale}/timeline?date=1957-10-04`), hint: '?date=1957-10-04' },
];

export default function CommandPalette() {
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);
    const router = useRouter();
    const pathname = usePathname();
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);

    const currentLocale = useMemo(() => {
        const firstSegment = pathname.split('/').filter(Boolean)[0];
        return firstSegment === 'hi' ? 'hi' : 'en';
    }, [pathname]);

    const filteredCommands = useMemo(() => {
        const query = input.toLowerCase().trim();
        if (!query) return COMMAND_REGISTRY.slice(0, 6);
        return COMMAND_REGISTRY.filter((command) =>
            command.label.toLowerCase().includes(query) ||
            command.keywords.some((keyword) => keyword.toLowerCase().includes(query))
        );
    }, [input]);

    const closePalette = () => {
        setIsOpen(false);
        setInput('');
        setSelectedIndex(0);
    };

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                setSelectedIndex(0);
                setInput('');
                setIsOpen((previous) => !previous);
            }
            if (event.key === 'Escape') closePalette();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    useEffect(() => {
        if (!isOpen) return;
        const timer = window.setTimeout(() => inputRef.current?.focus(), 10);
        return () => window.clearTimeout(timer);
    }, [isOpen]);

    useEffect(() => {
        const activeElement = listRef.current?.children[selectedIndex] as HTMLElement | undefined;
        activeElement?.scrollIntoView({ block: 'nearest' });
    }, [selectedIndex]);

    const handleSelectCommand = (command: CommandAction) => {
        command.execute(currentLocale, router);
        closePalette();
    };

    const fallbackNaturalLanguageParser = (rawInput: string) => {
        const command = rawInput.toLowerCase().trim();
        if (!command) return;

        if (command.includes('lab') || command.includes('engineering') || command.includes('render')) {
            router.push(`/${currentLocale}/lab`);
        } else if (command.includes('mission') || command.includes('control')) {
            router.push(`/${currentLocale}/mission-control`);
        } else if (command.includes('discover') || command.includes('board') || command.includes('notes')) {
            router.push(`/${currentLocale}/discoveries`);
        } else if (command.includes('archive') || command.includes('artifact')) {
            router.push(`/${currentLocale}/archive`);
        } else if (command.includes('voyager')) {
            router.push(`/${currentLocale}/artifacts/voyager-1`);
        } else if (command.includes('jwst') || command.includes('webb')) {
            router.push(`/${currentLocale}/artifacts/jwst`);
        } else if (command.includes('1969') || command.includes('apollo')) {
            router.push(`/${currentLocale}/timeline?date=1969-07-20`);
        } else if (command.includes('1957') || command.includes('sputnik')) {
            router.push(`/${currentLocale}/timeline?date=1957-10-04`);
        } else {
            router.push(`/${currentLocale}/archive?search=${encodeURIComponent(command)}`);
        }
        closePalette();
    };

    const handleKeyDownInput = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setSelectedIndex((previous) => (previous + 1) % (filteredCommands.length || 1));
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setSelectedIndex((previous) => (previous - 1 + filteredCommands.length) % (filteredCommands.length || 1));
        } else if (event.key === 'Enter') {
            event.preventDefault();
            if (filteredCommands.length > 0) {
                handleSelectCommand(filteredCommands[Math.min(selectedIndex, filteredCommands.length - 1)]);
            } else {
                fallbackNaturalLanguageParser(input);
            }
        }
    };

    if (!isOpen) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="ASTRA Command Interface"
            className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-sm flex items-start justify-center pt-[15vh] px-4 animate-in fade-in duration-150"
            onClick={closePalette}
        >
            <div
                className="w-full max-w-2xl bg-slate-900 border border-slate-700 shadow-2xl shadow-cyan-950/40 rounded-sm overflow-hidden flex flex-col"
                onClick={(event) => event.stopPropagation()}
            >
                <div className="px-4 py-2 border-b border-slate-800 text-[10px] font-mono text-cyan-500 tracking-widest flex items-center justify-between bg-slate-950/60 select-none">
                    <div className="flex items-center gap-2">
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                        <span>ASTRA COMMAND INTERFACE // v10.0</span>
                    </div>
                    <span className="text-slate-400">LOCALE: {currentLocale.toUpperCase()}</span>
                </div>

                <div className="p-4 border-b border-slate-800/80 flex items-center gap-3">
                    <span className="text-cyan-400 font-mono text-lg select-none">&gt;</span>
                    <input
                        ref={inputRef}
                        type="text"
                        value={input}
                        onChange={(event) => {
                            setInput(event.target.value);
                            setSelectedIndex(0);
                        }}
                        onKeyDown={handleKeyDownInput}
                        placeholder="Search telemetry, execute directives, or query year (e.g. '1969')..."
                        className="w-full bg-transparent text-lg font-mono text-slate-100 focus:outline-none placeholder:text-slate-600"
                    />
                    {input && (
                        <button type="button" onClick={() => { setInput(''); setSelectedIndex(0); }}
                            className="text-[10px] font-mono text-slate-500 hover:text-slate-300 px-1.5 py-0.5 border border-slate-700 rounded">
                            CLEAR
                        </button>
                    )}
                </div>

                <div ref={listRef} className="max-h-[320px] overflow-y-auto p-2 divide-y divide-slate-800/40 font-mono text-sm scrollbar-thin scrollbar-thumb-slate-700">
                    {filteredCommands.length > 0 ? filteredCommands.map((command, index) => {
                        const selected = index === selectedIndex;
                        return (
                            <button
                                type="button"
                                key={command.id}
                                onClick={() => handleSelectCommand(command)}
                                onMouseEnter={() => setSelectedIndex(index)}
                                className={`w-full text-left flex items-center justify-between px-3 py-2.5 rounded cursor-pointer transition-colors ${selected
                                    ? 'bg-cyan-950/50 border border-cyan-700/50 text-cyan-200'
                                    : 'text-slate-300 hover:bg-slate-800/50 border border-transparent'}`}
                            >
                                <span className="flex items-center gap-3">
                                    <span className="text-[9px] px-1.5 py-0.5 rounded uppercase tracking-wider font-semibold bg-slate-800 text-slate-300">
                                        {command.category}
                                    </span>
                                    <span className="text-xs md:text-sm">{command.label}</span>
                                </span>
                                {command.hint && <span className="text-[11px] text-slate-500 tracking-tight hidden sm:inline">{command.hint}</span>}
                            </button>
                        );
                    }) : (
                        <div className="py-6 text-center font-mono">
                            <p className="text-xs text-slate-500">NO PREDEFINED DIRECTIVE MATCHED</p>
                            <p className="text-[11px] text-cyan-500/80 mt-1">
                                Press [ENTER] to execute dynamic archive search for &quot;{input}&quot;
                            </p>
                        </div>
                    )}
                </div>

                <div className="px-4 py-2.5 bg-slate-950 border-t border-slate-800 text-[10px] font-mono text-slate-500 flex items-center justify-between tracking-wider select-none">
                    <div className="flex items-center gap-3">
                        <span><kbd className="px-1 py-0.5 bg-slate-800 text-slate-300 rounded border border-slate-700">↑</kbd>{' '}<kbd className="px-1 py-0.5 bg-slate-800 text-slate-300 rounded border border-slate-700">↓</kbd> NAVIGATE</span>
                        <span><kbd className="px-1 py-0.5 bg-slate-800 text-slate-300 rounded border border-slate-700">↵</kbd> EXECUTE</span>
                    </div>
                    <span><kbd className="px-1 py-0.5 bg-slate-800 text-slate-300 rounded border border-slate-700">ESC</kbd> ABORT</span>
                </div>
            </div>
        </div>
    );
}
