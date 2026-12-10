// Browser-safe Mission Control API client. NASA credentials remain on the server.
export interface IssTelemetry {
    latitude: number;
    longitude: number;
    altitude: number;
    velocity: number;
    visibility?: string;
}

export interface ApodResponse {
    media_type: string;
    url?: string;
    title: string;
    explanation: string;
}

export interface LaunchResponse {
    net?: string;
    name: string;
    launch_service_provider?: { name: string };
    pad?: { name: string };
}

export interface NearEarthObject {
    id: string;
    name: string;
    estimated_diameter?: { meters?: { estimated_diameter_max?: number } };
    close_approach_data?: Array<{
        miss_distance?: { kilometers?: string };
        relative_velocity?: { kilometers_per_second?: string };
    }>;
    is_potentially_hazardous_asteroid: boolean;
}

async function requestJson<T>(resource: 'iss' | 'apod' | 'launch' | 'neos'): Promise<T> {
    const response = await fetch(`/api/mission-control/${resource}`, {
        cache: 'no-store',
        headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
        const body: { error?: string } | null = await response.json().catch(() => null);
        throw new Error(body?.error || `Mission Control request failed (${response.status})`);
    }

    return response.json() as Promise<T>;
}

export function fetchISS(): Promise<IssTelemetry> {
    return requestJson<IssTelemetry>('iss');
}

export function fetchAPOD(): Promise<ApodResponse> {
    return requestJson<ApodResponse>('apod');
}

export function fetchNextLaunch(): Promise<LaunchResponse | null> {
    return requestJson<LaunchResponse | null>('launch');
}

export function fetchNEOs(): Promise<NearEarthObject[]> {
    return requestJson<NearEarthObject[]>('neos');
}
