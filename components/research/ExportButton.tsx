'use client';

import type { Artifact } from '@/lib/types';

function csvCell(value: unknown) {
    const text = value === null || value === undefined ? '' : String(value);
    return `"${text.replace(/"/g, '""')}"`;
}

export default function ExportButton({ artifacts }: { artifacts: Artifact[] }) {
    const handleExport = () => {
        if (!artifacts?.length) {
            window.alert('No data available to export based on the current filters.');
            return;
        }

        const headers = [
            'ID', 'Name', 'Category', 'Year', 'Organization', 'Country',
            'Mission', 'Destination', 'Status', 'Mass (kg)',
        ];
        const rows = artifacts.map((artifact) => [
            artifact.id,
            artifact.name,
            artifact.category,
            artifact.year,
            artifact.organization,
            artifact.country,
            artifact.mission,
            artifact.destination,
            artifact.status,
            artifact.mass,
        ].map(csvCell).join(','));

        const blob = new Blob([[headers.map(csvCell).join(','), ...rows].join('\r\n')], {
            type: 'text/csv;charset=utf-8;',
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'astra_archive_research_export.csv';
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    };

    return (
        <button
            onClick={handleExport}
            disabled={!artifacts?.length}
            className="border border-slate-600 px-3 py-2 text-xs hover:bg-slate-800 transition-colors text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
        >
            EXPORT DATA
        </button>
    );
}
