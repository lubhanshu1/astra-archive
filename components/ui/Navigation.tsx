'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

export default function Navigation() {
    const pathname = usePathname();
    const locale = pathname.split('/').filter(Boolean)[0] === 'hi' ? 'hi' : 'en';

    const mode = useMemo(() => {
        const parts = pathname.split('/').filter(Boolean);
        if (parts[0] === 'en' || parts[0] === 'hi') parts.shift();
        return (parts.join('/') || 'HOME').toUpperCase();
    }, [pathname]);

    const [time, setTime] = useState('');

    useEffect(() => {
        const updateTime = () => {
            setTime(new Date().toISOString().slice(11, 19) + ' UTC');
        };
        updateTime();
        const timer = setInterval(updateTime, 1000);
        return () => clearInterval(timer);
    }, []);

    const links = [
        ['ARCHIVE', 'archive'],
        ['MISSIONS', 'missions'],
        ['TIMELINE', 'timeline'],
        ['LAB', 'lab'],
        ['RESEARCH', 'research'],
        ['LIVE DATA', 'mission-control'],
    ] as const;

    return (
        <nav className="fixed top-0 left-0 w-full h-12 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-4 px-3 md:px-6 text-[10px] font-mono text-slate-400 z-[90]">
            <div className="flex items-center gap-3 md:gap-5 min-w-0">
                <Link href={`/${locale}`} className="text-cyan-500 font-bold tracking-widest whitespace-nowrap">
                    ASTRA OS
                </Link>
                <span className="hidden sm:inline bg-slate-900 px-2 py-1 rounded text-slate-300 tracking-widest border border-slate-800 whitespace-nowrap">
                    MODE: {mode}
                </span>
                <div className="flex items-center gap-3 md:gap-5 overflow-x-auto whitespace-nowrap">
                    {links.map(([label, route]) => (
                        <Link
                            key={route}
                            href={`/${locale}/${route}`}
                            className={`hover:text-cyan-400 transition-colors ${mode === route.toUpperCase() ? 'text-cyan-400' : ''}`}
                        >
                            {label}
                        </Link>
                    ))}
                </div>
            </div>

            <div className="hidden lg:flex gap-5 items-center shrink-0">
                <span className="tracking-widest">{time}</span>
                <span className="flex items-center gap-2 tracking-widest">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    DATA: NOMINAL
                </span>
                <span className="text-slate-600 border border-slate-700 px-2 py-1 rounded">CTRL+K</span>
            </div>
        </nav>
    );
}
