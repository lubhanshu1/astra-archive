'use client';

import type { Artifact } from '@/lib/types';

type SourceMetadata = {
    mass?: string;
    destination?: string;
    year?: string;
};

type ArtifactWithSources = Artifact & {
    sourceMetadata?: SourceMetadata;
};

export default function DataProvenance({ artifact }: { artifact: Artifact }) {
    const sourceMetadata = (artifact as ArtifactWithSources).sourceMetadata;
    const fields: Array<{ label: string; value: string | number | null | undefined; source?: string }> = [
        { label: 'MASS', value: artifact.mass ? `${artifact.mass} kg` : null, source: sourceMetadata?.mass },
        { label: 'DESTINATION', value: artifact.destination, source: sourceMetadata?.destination },
        { label: 'YEAR', value: artifact.year, source: sourceMetadata?.year },
    ];

    return (
        <div className="bg-slate-900 p-4 font-mono text-xs border border-slate-700">
            <h3 className="text-cyan-500 mb-4 border-b border-slate-800 pb-2">DATA PROVENANCE</h3>
            <table className="w-full text-left border-collapse">
                <thead>
                    <tr className="text-slate-500 border-b border-slate-800">
                        <th className="py-2">DATA FIELD</th>
                        <th className="py-2">VALUE</th>
                        <th className="py-2">STATUS</th>
                        <th className="py-2">SOURCE</th>
                    </tr>
                </thead>
                <tbody>
                    {fields.map((field) => (
                        <tr key={field.label} className="border-b border-slate-800/50 text-slate-300">
                            <td className="py-2">{field.label}</td>
                            <td className="py-2">{field.value ?? 'DATA UNAVAILABLE'}</td>
                            <td className="py-2">
                                {field.value !== null && field.value !== undefined
                                    ? <span className="text-emerald-400">RECORDED</span>
                                    : <span className="text-slate-600">—</span>}
                            </td>
                            <td className="py-2 text-cyan-600">{field.source || '—'}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
