import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ resource: string }> };

async function getJson(url: string, revalidate?: number) {
    const response = await fetch(url, revalidate
        ? { next: { revalidate } }
        : { cache: 'no-store' });

    if (!response.ok) {
        throw new Error(`Upstream service returned ${response.status}`);
    }

    return response.json();
}

export async function GET(_request: Request, context: RouteContext) {
    const { resource } = await context.params;

    try {
        switch (resource) {
            case 'iss': {
                const data = await getJson('https://api.wheretheiss.at/v1/satellites/25544');
                return NextResponse.json(data);
            }

            case 'apod': {
                // Keep the NASA key server-side. DEMO_KEY is a rate-limited fallback.
                const apiKey = process.env.NASA_API_KEY?.trim() || 'DEMO_KEY';
                const url = new URL('https://api.nasa.gov/planetary/apod');
                url.searchParams.set('api_key', apiKey);
                return NextResponse.json(await getJson(url.toString(), 86400));
            }

            case 'launch': {
                // Use the supported production Launch Library 2 endpoint.
                const data = await getJson(
                    'https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=1',
                    1800
                );
                const launch = data?.results?.[0] ?? null;
                return NextResponse.json(launch);
            }

            case 'neos': {
                const apiKey = process.env.NASA_API_KEY?.trim() || 'DEMO_KEY';
                const date = new Date().toISOString().slice(0, 10);
                const url = new URL('https://api.nasa.gov/neo/rest/v1/feed');
                url.searchParams.set('start_date', date);
                url.searchParams.set('end_date', date);
                url.searchParams.set('api_key', apiKey);
                const data = await getJson(url.toString(), 21600);
                return NextResponse.json(data?.near_earth_objects?.[date] ?? []);
            }

            default:
                return NextResponse.json({ error: 'Unknown Mission Control resource.' }, { status: 404 });
        }
    } catch (error) {
        console.error(`Mission Control ${resource} request failed:`, error);
        return NextResponse.json(
            { error: 'This live data source is temporarily unavailable. Please try again later.' },
            { status: 502 }
        );
    }
}
