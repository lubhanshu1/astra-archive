import { getArtifact } from '@/lib/data';
import Link from 'next/link';
import { notFound } from 'next/navigation';

type DiscoveryPageProps = { params: Promise<{ id: string; locale: string }> };

export default async function DiscoveryPage({ params }: DiscoveryPageProps) {
    const { id, locale } = await params;
    const artifact = getArtifact(id);

    if (!artifact) notFound();

    const archiveFact = artifact.mass
        ? `RECORDED MASS: ${artifact.mass.toLocaleString()} KG`
        : artifact.dimensions
            ? `RECORDED DIMENSIONS: ${Object.entries(artifact.dimensions)
                .map(([key, value]) => `${key.toUpperCase()} ${value} M`)
                .join(' · ')}`
            : artifact.status
                ? `ARCHIVE STATUS: ${artifact.status.toUpperCase()}`
                : 'NO ADDITIONAL SPECIFICATION RECORDED';

    return (
        <div className="min-h-screen bg-slate-950 text-slate-300 font-mono flex items-center justify-center p-6">
            <div className="max-w-2xl w-full border border-cyan-500 bg-slate-900/50 p-8 relative">
                <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-cyan-400" />
                <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-cyan-400" />

                <h1 className="text-cyan-500 font-bold tracking-[0.3em] mb-8 border-b border-slate-800 pb-4 flex justify-between gap-4">
                    <span>RANDOM DISCOVERY</span>
                    <span className="text-slate-500 text-xs">ASTRA.ARCHIVE</span>
                </h1>

                <div className="space-y-6 text-sm md:text-base">
                    <div className="flex flex-col sm:flex-row border-b border-slate-800/50 pb-3 gap-1 sm:gap-4">
                        <span className="sm:w-40 text-slate-500">ARTIFACT</span>
                        <span className="text-white font-bold">{artifact.name}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row border-b border-slate-800/50 pb-3 gap-1 sm:gap-4">
                        <span className="sm:w-40 text-slate-500">CATEGORY</span>
                        <span>{artifact.category || 'UNCLASSIFIED'}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row border-b border-slate-800/50 pb-3 gap-1 sm:gap-4">
                        <span className="sm:w-40 text-slate-500">YEAR</span>
                        <span>{artifact.year || 'UNKNOWN'}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row border-b border-slate-800/50 pb-3 gap-1 sm:gap-4">
                        <span className="sm:w-40 text-slate-500">MISSION</span>
                        <span>{artifact.mission || 'INDEPENDENT / UNKNOWN'}</span>
                    </div>
                    <div className="flex flex-col sm:flex-row border-b border-slate-800/50 pb-3 gap-1 sm:gap-4">
                        <span className="sm:w-40 text-slate-500">OPERATOR</span>
                        <span>{artifact.organization || 'DATA UNAVAILABLE'}</span>
                    </div>

                    <div className="mt-8 bg-cyan-950/30 border border-cyan-900 p-4">
                        <div className="text-cyan-600 text-xs mb-2">ARCHIVE FACT · SOURCE DATASET</div>
                        <div className="text-cyan-300 tracking-wide">{archiveFact}</div>
                        <p className="text-slate-500 text-xs mt-3">{artifact.description}</p>
                    </div>
                </div>

                <div className="mt-10 flex flex-col sm:flex-row gap-4">
                    <Link
                        href={`/api/discovery/random?locale=${locale}`}
                        className="flex-1 text-center bg-cyan-900/50 hover:bg-cyan-800 border border-cyan-700 py-3 text-sm tracking-widest transition-colors"
                    >
                        [ RE-ROLL DISCOVERY ]
                    </Link>
                    <Link
                        href={`/${locale}/artifacts/${artifact.id}`}
                        className="flex-1 text-center border border-slate-700 py-3 text-sm tracking-widest hover:bg-slate-800 transition-colors"
                    >
                        [ VIEW ARTIFACT ]
                    </Link>
                </div>
            </div>
        </div>
    );
}
