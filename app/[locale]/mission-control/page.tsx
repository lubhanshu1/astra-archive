'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchISS, fetchAPOD, fetchNextLaunch, fetchNEOs } from '@/lib/api';
import { IssGlobe } from '@/components/3d/ClientWrappers';

type NearEarthObject = {
    id: string;
    name: string;
    estimated_diameter?: {
        meters?: { estimated_diameter_max?: number };
    };
    close_approach_data?: Array<{
        miss_distance?: { kilometers?: string };
        relative_velocity?: { kilometers_per_second?: string };
    }>;
    is_potentially_hazardous_asteroid: boolean;
};

const queryOptions = { retry: 1, refetchOnWindowFocus: false };

export default function MissionControlPage() {
    const issQuery = useQuery({
        queryKey: ['iss'],
        queryFn: fetchISS,
        refetchInterval: 5000,
        ...queryOptions,
    });
    const apodQuery = useQuery({
        queryKey: ['apod'],
        queryFn: fetchAPOD,
        staleTime: 60 * 60 * 1000,
        ...queryOptions,
    });
    const launchQuery = useQuery({
        queryKey: ['launch'],
        queryFn: fetchNextLaunch,
        staleTime: 15 * 60 * 1000,
        ...queryOptions,
    });
    const neoQuery = useQuery({
        queryKey: ['neos'],
        queryFn: fetchNEOs,
        staleTime: 30 * 60 * 1000,
        ...queryOptions,
    });

    const iss = issQuery.data;
    const apod = apodQuery.data;
    const launch = launchQuery.data;
    const neos = neoQuery.data as NearEarthObject[] | undefined;

    return (
        <div className="max-w-screen-2xl mx-auto px-6 py-8">
            <header className="mb-8 border-b border-white/10 pb-6 flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
                <div>
                    <h1 className="text-3xl font-bold mb-2">Mission Control</h1>
                    <p className="font-mono text-slate-400 text-sm">LIVE TELEMETRY // SERVER-PROXIED DATA</p>
                </div>
                <div className="font-mono text-xs text-amber-500 bg-amber-950/30 px-3 py-2 border border-amber-900 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                    EXTERNAL FEEDS
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <section className="lg:col-span-2 border border-white/10 bg-slate-900/30 p-1 flex flex-col">
                    <div className="p-4 border-b border-white/5 font-mono text-xs text-cyan-500 flex justify-between">
                        <span>ISS ORBITAL TRACKER</span>
                        <span>POLLING: 5s</span>
                    </div>
                    <div className="relative h-[400px] bg-slate-950 w-full">
                        {iss ? (
                            <IssGlobe lat={iss.latitude} lon={iss.longitude} />
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center font-mono text-xs text-slate-500 p-6 text-center">
                                {issQuery.isError ? 'ISS TELEMETRY TEMPORARILY UNAVAILABLE' : 'ACQUIRING SIGNAL...'}
                            </div>
                        )}
                        {iss && (
                            <div className="absolute bottom-4 left-4 font-mono text-xs space-y-1 bg-slate-950/80 p-3 border border-slate-800 backdrop-blur-md">
                                <div className="text-slate-400">LAT: <span className="text-white">{Number(iss.latitude).toFixed(4)}°</span></div>
                                <div className="text-slate-400">LON: <span className="text-white">{Number(iss.longitude).toFixed(4)}°</span></div>
                                <div className="text-slate-400">ALT: <span className="text-white">{Number(iss.altitude).toFixed(2)} km</span></div>
                                <div className="text-slate-400">VEL: <span className="text-white">{Number(iss.velocity).toFixed(2)} km/h</span></div>
                                <div className="text-slate-400">STATE: <span className={iss.visibility === 'daylight' ? 'text-cyan-400' : 'text-indigo-400'}>{String(iss.visibility || 'UNKNOWN').toUpperCase()}</span></div>
                            </div>
                        )}
                    </div>
                </section>

                <section className="border border-white/10 bg-slate-900/30 p-5 font-mono">
                    <h2 className="text-xs text-slate-500 border-b border-white/10 pb-2 mb-4">NEXT ORBITAL LAUNCH</h2>
                    {launch ? (
                        <div className="space-y-4">
                            <div className="text-2xl text-white font-bold">
                                {launch.net ? new Date(launch.net).toLocaleDateString() : 'DATE UNAVAILABLE'}
                            </div>
                            <div>
                                <div className="text-slate-500 text-xs mb-1">MISSION</div>
                                <div className="text-cyan-400 text-sm">{launch.name || 'MISSION NAME UNAVAILABLE'}</div>
                            </div>
                            <div>
                                <div className="text-slate-500 text-xs mb-1">PROVIDER</div>
                                <div className="text-slate-200 text-sm">{launch.launch_service_provider?.name || 'DATA UNAVAILABLE'}</div>
                            </div>
                            <div>
                                <div className="text-slate-500 text-xs mb-1">PAD</div>
                                <div className="text-slate-200 text-sm">{launch.pad?.name || 'DATA UNAVAILABLE'}</div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-xs text-slate-500">
                            {launchQuery.isError
                                ? 'UPCOMING LAUNCH FEED TEMPORARILY UNAVAILABLE'
                                : launchQuery.isSuccess
                                    ? 'NO UPCOMING LAUNCH RECORD RETURNED'
                                    : 'FETCHING MANIFEST...'}
                        </div>
                    )}
                </section>

                <section className="border border-white/10 bg-slate-900/30 p-5">
                    <h2 className="font-mono text-xs text-slate-500 border-b border-white/10 pb-2 mb-4">ASTRONOMY PICTURE OF THE DAY</h2>
                    {apod ? (
                        <div>
                            {apod.media_type === 'image' && (
                                <img src={apod.url} alt={apod.title || 'Astronomy picture of the day'} className="w-full h-48 object-cover mb-4 border border-white/5" />
                            )}
                            <h3 className="font-bold text-white mb-2">{apod.title}</h3>
                            <p className="text-xs text-slate-400 line-clamp-4">{apod.explanation}</p>
                        </div>
                    ) : (
                        <div className="font-mono text-xs text-slate-500">
                            {apodQuery.isError ? 'NASA APOD FEED TEMPORARILY UNAVAILABLE' : 'DOWNLOADING IMAGE DATA...'}
                        </div>
                    )}
                </section>

                <section className="lg:col-span-2 border border-white/10 bg-slate-900/30 p-5 font-mono">
                    <h2 className="text-xs text-slate-500 border-b border-white/10 pb-2 mb-4 flex flex-wrap justify-between gap-2">
                        <span>NEAR-EARTH OBJECTS (UTC TODAY)</span>
                        <span className="text-amber-500">NASA NeoWs</span>
                    </h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="text-slate-500 border-b border-white/5">
                                <tr>
                                    <th className="pb-2 pr-4 font-normal">DESIGNATION</th>
                                    <th className="pb-2 pr-4 font-normal">EST. DIAMETER (m)</th>
                                    <th className="pb-2 pr-4 font-normal">MISS DISTANCE (km)</th>
                                    <th className="pb-2 pr-4 font-normal">VELOCITY (km/s)</th>
                                    <th className="pb-2 font-normal">HAZARD</th>
                                </tr>
                            </thead>
                            <tbody className="text-slate-300">
                                {neos?.slice(0, 5).map((neo) => {
                                    const approach = neo.close_approach_data?.[0];
                                    return (
                                        <tr key={neo.id} className="border-b border-white/5 hover:bg-white/5">
                                            <td className="py-3 pr-4 text-cyan-400">{neo.name}</td>
                                            <td className="py-3 pr-4">{Math.round(neo.estimated_diameter?.meters?.estimated_diameter_max ?? 0)}</td>
                                            <td className="py-3 pr-4">{approach?.miss_distance?.kilometers ? Math.round(Number(approach.miss_distance.kilometers)).toLocaleString() : 'N/A'}</td>
                                            <td className="py-3 pr-4">{approach?.relative_velocity?.kilometers_per_second ? Number(approach.relative_velocity.kilometers_per_second).toFixed(2) : 'N/A'}</td>
                                            <td className="py-3">
                                                {neo.is_potentially_hazardous_asteroid
                                                    ? <span className="text-red-400 bg-red-950/50 px-2 py-1">YES</span>
                                                    : 'NO'}
                                            </td>
                                        </tr>
                                    );
                                })}
                                {(!neos || neos.length === 0) && (
                                    <tr>
                                        <td colSpan={5} className="py-4 text-center text-slate-500">
                                            {neoQuery.isError
                                                ? 'NASA NEOWS FEED TEMPORARILY UNAVAILABLE'
                                                : neoQuery.isSuccess
                                                    ? 'NO NEO RECORDS RETURNED FOR THIS UTC DATE'
                                                    : 'SCANNING SECTOR...'}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </div>
    );
}
