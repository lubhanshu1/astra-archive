import Link from 'next/link';
import { getAllArtifacts } from '@/lib/data';
import type { Artifact } from '@/lib/types';

type MissionsPageProps = { params: Promise<{ locale: string }> };

export default async function MissionsPage({ params }: MissionsPageProps) {
    const { locale } = await params;
    const groups = new Map<string, Artifact[]>();

    for (const artifact of getAllArtifacts()) {
        const missionName = artifact.mission || 'Independent / Unassigned';
        const current = groups.get(missionName) ?? [];
        current.push(artifact);
        groups.set(missionName, current);
    }

    const missions = Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b));

    return (
        <div className="max-w-screen-2xl mx-auto px-6 py-12">
            <header className="mb-10 border-b border-white/10 pb-6 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                    <div className="font-mono text-cyan-500 text-xs tracking-[0.2em] mb-3">[ ARCHIVE INDEX // MISSION RECORDS ]</div>
                    <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">Mission Database</h1>
                    <p className="font-mono text-sm text-slate-400">Mission groupings generated from the ASTRA artifact archive.</p>
                </div>
                <div className="font-mono text-xs text-cyan-400 border border-cyan-900 bg-cyan-950/30 px-4 py-2">
                    {missions.length} PROGRAMS · {getAllArtifacts().length} ASSETS
                </div>
            </header>

            {missions.length === 0 ? (
                <div className="border border-dashed border-slate-700 p-12 text-center font-mono text-slate-500">
                    NO MISSION RECORDS FOUND
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {missions.map(([name, assets]) => (
                        <article key={name} className="border border-white/10 bg-slate-900/40 p-6 hover:border-cyan-800/70 transition-colors">
                            <div className="flex items-start justify-between gap-3 mb-6">
                                <div>
                                    <div className="font-mono text-[10px] tracking-widest text-slate-500 mb-2">MISSION PROGRAM</div>
                                    <h2 className="text-xl font-bold text-white">{name}</h2>
                                </div>
                                <span className="shrink-0 font-mono text-xs text-cyan-400 border border-cyan-900/80 px-2 py-1">
                                    {assets.length} {assets.length === 1 ? 'ASSET' : 'ASSETS'}
                                </span>
                            </div>

                            <div className="space-y-3">
                                {assets.map((asset) => (
                                    <Link
                                        key={asset.id}
                                        href={`/${locale}/artifacts/${asset.id}`}
                                        className="flex items-center justify-between gap-4 border-t border-white/5 pt-3 text-sm group"
                                    >
                                        <span className="text-slate-300 group-hover:text-cyan-300 transition-colors">{asset.name}</span>
                                        <span className="font-mono text-[10px] text-slate-600 shrink-0">{asset.year || 'YEAR N/A'}</span>
                                    </Link>
                                ))}
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}
