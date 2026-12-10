// Browser-safe API client. NASA credentials remain on the server.
async function requestJson<T>(resource: 'iss' | 'apod' | 'launch' | 'neos'): Promise<T> {
    const response = await fetch(`/api/mission-control/${resource}`, {
        cache: 'no-store',
        headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error || `Mission Control request failed (${response.status})`);
    }

    return response.json() as Promise<T>;
}

export function fetchISS() {
    return requestJson<any>('iss');
}

export function fetchAPOD() {
    return requestJson<any>('apod');
}

export function fetchNextLaunch() {
    return requestJson<any>('launch');
}

export function fetchNEOs() {
    return requestJson<any[]>('neos');
}
