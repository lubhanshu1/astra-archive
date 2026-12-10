'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useCallback } from 'react';

const categories = [
    'Launch Vehicle', 'Lander', 'Space Probe', 'Space Telescope', 'Rover',
    'Spacecraft', 'Space Station', 'Lander/Rover', 'Orbiter', 'Solar Observatory', 'Satellite',
];

const organizations = [
    'NASA', 'NASA/ESA', 'NASA/ESA/CSA',
    'NASA/Roscosmos/JAXA/ESA/CSA', 'ISRO', 'Soviet Space Program',
];

const destinations = [
    'Earth Orbit', 'Moon', 'Mars', 'Outer Solar System', 'Sun-Earth L1', 'Sun-Earth L2',
];

export default function FilterPanel() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const updateFilter = useCallback((name: string, value: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (value) params.set(name, value);
        else params.delete(name);

        const query = params.toString();
        router.push(query ? `${pathname}?${query}` : pathname);
    }, [pathname, router, searchParams]);

    const activeFilters = Array.from(searchParams.entries())
        .filter(([key]) => ['category', 'organization', 'destination'].includes(key));

    return (
        <div className="p-4 font-mono text-xs text-slate-300 flex flex-col gap-5">
            <div className="text-cyan-500 font-bold tracking-widest border-b border-slate-800 pb-2">
                RESEARCH FILTERS
            </div>

            {activeFilters.length > 0 && (
                <div>
                    <div className="text-slate-500 mb-2">ACTIVE FILTERS</div>
                    <div className="flex flex-wrap gap-2">
                        {activeFilters.map(([key, value]) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => updateFilter(key, '')}
                                className="bg-cyan-900/30 border border-cyan-700/50 text-cyan-300 px-2 py-1 hover:bg-red-900/50 hover:border-red-700 hover:text-red-300 transition-colors"
                                aria-label={`Remove ${key} filter`}
                            >
                                {value.toUpperCase()} ×
                            </button>
                        ))}
                        <button type="button" onClick={() => router.push(pathname)} className="text-slate-500 underline">
                            CLEAR ALL
                        </button>
                    </div>
                </div>
            )}

            <div>
                <label htmlFor="research-category" className="text-slate-500 block mb-2">CATEGORY</label>
                <select
                    id="research-category"
                    className="w-full bg-slate-950 border border-slate-700 p-2 text-slate-300 outline-none focus:border-cyan-500"
                    onChange={(event) => updateFilter('category', event.target.value)}
                    value={searchParams.get('category') || ''}
                >
                    <option value="">ALL CATEGORIES</option>
                    {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                </select>
            </div>

            <div>
                <label htmlFor="research-organization" className="text-slate-500 block mb-2">OPERATOR</label>
                <select
                    id="research-organization"
                    className="w-full bg-slate-950 border border-slate-700 p-2 text-slate-300 outline-none focus:border-cyan-500"
                    onChange={(event) => updateFilter('organization', event.target.value)}
                    value={searchParams.get('organization') || ''}
                >
                    <option value="">ALL OPERATORS</option>
                    {organizations.map((organization) => <option key={organization} value={organization}>{organization}</option>)}
                </select>
            </div>

            <div>
                <label htmlFor="research-destination" className="text-slate-500 block mb-2">DESTINATION</label>
                <select
                    id="research-destination"
                    className="w-full bg-slate-950 border border-slate-700 p-2 text-slate-300 outline-none focus:border-cyan-500"
                    onChange={(event) => updateFilter('destination', event.target.value)}
                    value={searchParams.get('destination') || ''}
                >
                    <option value="">ALL DESTINATIONS</option>
                    {destinations.map((destination) => <option key={destination} value={destination}>{destination}</option>)}
                </select>
            </div>
        </div>
    );
}
