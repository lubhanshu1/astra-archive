import Link from 'next/link';
import { getAllArtifacts } from '@/lib/data';
import type { Mission } from '@/lib/types';
import ExportButton from '@/components/research/ExportButton';
import FilterPanel from '@/components/research/FilterPanel';
import ArchiveAnalytics from '@/components/research/ArchiveAnalytics';
import KnowledgeGraphWrapper from '@/components/research/KnowledgeGraphWrapper';

export const dynamic = 'force-dynamic';

type ResearchWorkspaceProps = {
    params: Promise<{ locale: string }>;
    searchParams: Promise<{ [key: string]: string | undefined }>;
};

const DESTINATIONS: Record<string, string> = {
    'saturn-v': 'Moon',
    'apollo-lm': 'Moon',
    'voyager-1': 'Outer Solar System',
    hubble: 'Earth Orbit',
    jwst: 'Sun-Earth L2',
    perseverance: 'Mars',
    'viking-1': 'Mars',
    'space-shuttle': 'Earth Orbit',
    iss: 'Earth Orbit',
    'chandrayaan-3': 'Moon',
    mangalyaan: 'Mars',
    pslv: 'Earth Orbit',
    'gslv-mk3': 'Earth Orbit',
    'aditya-l1': 'Sun-Earth L1',
    'sputnik-1': 'Earth Orbit',
};

export default async function ResearchWorkspace({ params, searchParams }: ResearchWorkspaceProps) {
    const [{ locale }, filters] = await Promise.all([params, searchParams]);

    // The project can run without a configured PostgreSQL instance. The local archive
    // dataset is the reliable baseline; filters, graph and export all use this same data.
    const allArtifacts = getAllArtifacts().map((artifact) => ({
        ...artifact,
        destination: DESTINATIONS[artifact.id] || 'Unspecified',
    }));

    const filteredArtifacts = allArtifacts.filter((artifact) => {
        if (filters.category && artifact.category !== filters.category) return false;
        if (filters.organization && artifact.organization !== filters.organization) return false;
        if (filters.destination && artifact.destination !== filters.destination) return false;
        return true;
    });

    const missionNames = Array.from(new Set(
        allArtifacts.map((artifact) => artifact.mission).filter((name): name is string => Boolean(name))
    ));
    const missions: Mission[] = missionNames.map((name) => ({
        id: name,
        name,
        objective: 'Mission grouping derived from the ASTRA archive dataset.',
    }));

    return (
        <div className="min-h-screen bg-slate-950 text-slate-300 font-mono flex flex-col">
            <header className="border-b border-slate-800 p-4 md:px-6 flex flex-col md:flex-row justify-between md:items-center gap-3">
                <div>
                    <h1 className="text-lg md:text-xl font-bold tracking-widest text-white">ASTRA RESEARCH ENGINE</h1>
                    <p className="text-[10px] text-slate-500 mt-1">LOCAL ARCHIVE DATASET · DATABASE NOT REQUIRED</p>
                </div>
                <div className="flex gap-4 items-center">
                    <span className="text-emerald-500 text-xs flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        ARCHIVE DATA READY
                    </span>
                    <ExportButton artifacts={filteredArtifacts} />
                </div>
            </header>

            <div className="flex flex-1 flex-col lg:flex-row min-h-0">
                <aside className="lg:w-64 lg:shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800 bg-slate-900/50">
                    <FilterPanel />
                </aside>

                <main className="flex-1 min-w-0 p-4 md:p-6 space-y-8">
                    <section>
                        <div className="flex flex-wrap justify-between items-end gap-3 mb-4">
                            <div>
                                <h2 className="text-cyan-500 text-sm font-bold">KNOWLEDGE GRAPH</h2>
                                <p className="text-[10px] text-slate-500 mt-1">ARTIFACT · MISSION · OPERATOR RELATIONSHIPS</p>
                            </div>
                            <span className="text-xs text-slate-500">{filteredArtifacts.length} / {allArtifacts.length} RECORDS</span>
                        </div>
                        <div className="border border-slate-800 rounded-sm overflow-hidden relative">
                            <KnowledgeGraphWrapper artifacts={filteredArtifacts} missions={missions} />
                        </div>
                    </section>

                    <section>
                        <h2 className="text-cyan-500 mb-4 text-sm font-bold">ARCHIVE ANALYTICS</h2>
                        <ArchiveAnalytics artifacts={filteredArtifacts} />
                    </section>

                    <section>
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-cyan-500 text-sm font-bold">MATCHING ARTIFACTS</h2>
                            <span className="text-[10px] text-slate-500">SELECT A RECORD TO INSPECT</span>
                        </div>
                        {filteredArtifacts.length === 0 ? (
                            <div className="border border-dashed border-slate-700 p-8 text-center text-xs text-slate-500">
                                NO RECORDS MATCH THE CURRENT FILTERS.
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                                {filteredArtifacts.map((artifact) => (
                                    <Link
                                        key={artifact.id}
                                        href={`/${locale}/artifacts/${artifact.id}`}
                                        className="border border-white/10 bg-slate-900/30 p-4 hover:border-cyan-700/70 transition-colors"
                                    >
                                        <div className="text-[10px] text-slate-500 mb-2">{artifact.category.toUpperCase()} · {artifact.year}</div>
                                        <div className="text-white font-sans font-semibold">{artifact.name}</div>
                                        <div className="text-[10px] text-slate-500 mt-2">{artifact.organization} · {artifact.destination}</div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </section>
                </main>
            </div>
        </div>
    );
}
