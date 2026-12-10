import type { Artifact } from './types';

type CollectionRecord = Record<string, string[]>;

function readCollections(): CollectionRecord {
    try {
        const saved: unknown = JSON.parse(window.localStorage.getItem('astra_collections') || '{}');
        if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {};
        return Object.fromEntries(
            Object.entries(saved).filter((entry): entry is [string, string[]] =>
                Array.isArray(entry[1]) && entry[1].every((id) => typeof id === 'string')
            )
        );
    } catch {
        return {};
    }
}

function csvCell(value: unknown): string {
    const text = value === null || value === undefined ? '' : String(value);
    return `"${text.replace(/"/g, '""')}"`;
}

export const CollectionManager = {
    save: (name: string, artifactIds: string[]) => {
        const collections = readCollections();
        collections[name] = artifactIds;
        window.localStorage.setItem('astra_collections', JSON.stringify(collections));
    },

    load: (name: string): string[] => readCollections()[name] || [],

    exportCSV: (artifacts: Artifact[]) => {
        if (artifacts.length === 0) return;

        const headers = ['id', 'name', 'category', 'year', 'organization', 'country', 'mission', 'status', 'mass'];
        const rows = artifacts.map((artifact) => [
            artifact.id, artifact.name, artifact.category, artifact.year, artifact.organization,
            artifact.country, artifact.mission, artifact.status, artifact.mass,
        ].map(csvCell).join(','));

        const blob = new Blob([[headers.map(csvCell).join(','), ...rows].join('\r\n')], {
            type: 'text/csv;charset=utf-8;',
        });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = 'astra_export.csv';
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        URL.revokeObjectURL(url);
    },
};
