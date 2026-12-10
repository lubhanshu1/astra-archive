'use client';

import { useEffect, useState } from 'react';
import { Database, Download, Trash2, Save } from 'lucide-react';

interface ResearchNote {
    id: string;
    text: string;
    timestamp: string;
}

const STORAGE_KEY = 'astra-research';

export default function Discoveries() {
    const [notes, setNotes] = useState<ResearchNote[]>([]);
    const [input, setInput] = useState('');
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            try {
                const saved = window.localStorage.getItem(STORAGE_KEY);
                const parsed: unknown = saved ? JSON.parse(saved) : [];
                if (Array.isArray(parsed)) {
                    setNotes(parsed.filter((item): item is ResearchNote =>
                        Boolean(item) &&
                        typeof item.id === 'string' &&
                        typeof item.text === 'string' &&
                        typeof item.timestamp === 'string'
                    ));
                }
            } catch {
                console.error('Could not read saved ASTRA research notes.');
            }
            setLoaded(true);
        }, 0);

        return () => window.clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (loaded) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    }, [loaded, notes]);

    const addNote = () => {
        const text = input.trim();
        if (!text || !loaded) return;
        setNotes((previous) => [{
            id: crypto.randomUUID(),
            text,
            timestamp: new Date().toISOString(),
        }, ...previous]);
        setInput('');
    };

    const clearNotes = () => {
        if (loaded && window.confirm('WARNING: Purging telemetry will delete all local session data. Proceed?')) {
            setNotes([]);
            window.localStorage.removeItem(STORAGE_KEY);
        }
    };

    const exportJSON = () => {
        if (!loaded || notes.length === 0) return;
        const payload = {
            system: 'ASTRA_OS',
            phase: '10.0',
            export_date: new Date().toISOString(),
            total_records: notes.length,
            data: notes,
        };
        const href = 'data:application/json;charset=utf-8,' +
            encodeURIComponent(JSON.stringify(payload, null, 2));
        const anchor = document.createElement('a');
        anchor.href = href;
        anchor.download = `astra_telemetry_${Date.now()}.json`;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
    };

    return (
        <div className="max-w-5xl mx-auto p-8 font-mono">
            <header className="mb-12 border-b border-slate-800 pb-4 flex flex-col md:flex-row justify-between md:items-end gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-cyan-500 tracking-widest mb-2 flex items-center gap-3">
                        <Database className="w-6 h-6" /> RESEARCH LOGS
                    </h1>
                    <p className="text-slate-500 text-xs tracking-widest">LOCAL STORAGE PERSISTENCE // JSON EXPORT ACTIVE</p>
                </div>
                <div className="flex gap-4">
                    <button onClick={exportJSON} disabled={!loaded || notes.length === 0}
                        className="flex items-center gap-2 text-xs text-cyan-400 hover:bg-cyan-950/50 border border-cyan-800 px-3 py-2 disabled:opacity-30">
                        <Download className="w-4 h-4" /> EXPORT JSON
                    </button>
                    <button onClick={clearNotes} disabled={!loaded || notes.length === 0}
                        className="flex items-center gap-2 text-xs text-red-500 hover:bg-red-950/50 border border-red-900 px-3 py-2 disabled:opacity-30">
                        <Trash2 className="w-4 h-4" /> PURGE DATA
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="space-y-4">
                    <div className="bg-slate-900/50 border border-slate-800 p-4 relative">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-900 to-transparent" />
                        <label htmlFor="research-note" className="block text-[10px] text-cyan-600 mb-3 tracking-widest uppercase">Log Observation</label>
                        <textarea id="research-note" value={input} onChange={(event) => setInput(event.target.value)}
                            onKeyDown={(event) => {
                                if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                                    event.preventDefault();
                                    addNote();
                                }
                            }}
                            placeholder="Record artifact details, cross-reference data, or note anomalies... (Ctrl+Enter to save)"
                            className="w-full h-40 bg-slate-950 border border-slate-800 text-slate-200 p-3 text-sm focus:outline-none focus:border-cyan-700 resize-none" />
                        <button type="button" onClick={addNote} disabled={!loaded || !input.trim()}
                            className="mt-4 w-full flex justify-center items-center gap-2 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-50 text-xs tracking-widest disabled:opacity-40">
                            <Save className="w-4 h-4" /> COMMIT TO RECORD
                        </button>
                    </div>
                </div>

                <div className="lg:col-span-2">
                    <div className="text-[10px] text-slate-500 tracking-widest border-b border-slate-800 pb-2 mb-4 flex justify-between">
                        <span>SESSION RECORDS: {loaded ? notes.length : '…'}</span>
                        <span>STATUS: {!loaded ? 'LOADING' : notes.length ? 'SYNCED' : 'AWAITING DATA'}</span>
                    </div>
                    <div className="flex flex-col gap-4 max-h-[60vh] overflow-y-auto pr-2">
                        {!loaded ? (
                            <div className="text-slate-600 text-center py-16 text-sm border border-dashed border-slate-800">LOADING LOCAL RESEARCH RECORDS…</div>
                        ) : notes.length === 0 ? (
                            <div className="text-slate-600 text-center py-16 text-sm border border-dashed border-slate-800">NO RESEARCH DATA FOUND IN CURRENT SESSION</div>
                        ) : notes.map((note) => (
                            <div key={note.id} className="bg-slate-900/50 p-4 border-l-2 border-cyan-800">
                                <div className="text-[10px] text-cyan-700 mb-3 flex justify-between items-center gap-3">
                                    <span>ID: {note.id.split('-')[0]}</span>
                                    <time dateTime={note.timestamp}>{new Date(note.timestamp).toLocaleString()}</time>
                                </div>
                                <p className="text-slate-300 text-sm whitespace-pre-wrap leading-relaxed">{note.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
