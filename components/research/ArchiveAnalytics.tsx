import type { Artifact } from '@/lib/types';

export default function ArchiveAnalytics({ artifacts }: { artifacts: Artifact[] }) {
    const organizations = new Set(artifacts.map((artifact) => artifact.organization)).size;
    const missions = new Set(artifacts.map((artifact) => artifact.mission).filter(Boolean)).size;
    const modeled = artifacts.filter((artifact) => artifact.hasModel).length;
    const years = artifacts.map((artifact) => artifact.year).filter((year) => Number.isFinite(year));

    const metrics = [
        { label: 'MATCHING RECORDS', value: artifacts.length },
        { label: 'MISSION GROUPS', value: missions },
        { label: 'OPERATORS', value: organizations },
        { label: '3D RECORDS', value: modeled },
    ];

    const categories = Array.from(new Set(artifacts.map((artifact) => artifact.category)))
        .map((category) => ({
            category,
            count: artifacts.filter((artifact) => artifact.category === category).length,
        }))
        .sort((a, b) => b.count - a.count);

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
                {metrics.map((metric) => (
                    <div key={metric.label} className="border border-slate-800 bg-slate-900/50 p-4">
                        <div className="text-[10px] text-slate-500 mb-2">{metric.label}</div>
                        <div className="text-2xl text-white font-bold">{metric.value}</div>
                    </div>
                ))}
            </div>
            <div className="border border-slate-800 bg-slate-900/30 p-4">
                <div className="text-[10px] text-slate-500 mb-3">CATEGORY DISTRIBUTION</div>
                {categories.length === 0 ? (
                    <p className="text-xs text-slate-600">No records match the active filters.</p>
                ) : (
                    <div className="space-y-3">
                        {categories.map(({ category, count }) => (
                            <div key={category} className="grid grid-cols-[minmax(0,1fr)_2fr_auto] gap-3 items-center text-xs">
                                <span className="text-slate-400 truncate">{category}</span>
                                <div className="h-1.5 bg-slate-800 overflow-hidden">
                                    <div className="h-full bg-cyan-600" style={{ width: `${(count / Math.max(artifacts.length, 1)) * 100}%` }} />
                                </div>
                                <span className="text-slate-300 tabular-nums">{count}</span>
                            </div>
                        ))}
                    </div>
                )}
                {years.length > 0 && (
                    <div className="text-[10px] text-slate-600 mt-4 pt-3 border-t border-slate-800">
                        YEAR RANGE IN FILTERED DATA: {Math.min(...years)}–{Math.max(...years)}
                    </div>
                )}
            </div>
        </div>
    );
}
