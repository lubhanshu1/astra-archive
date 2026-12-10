import { NextResponse } from 'next/server';
import { artifacts } from '@/lib/data';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    if (artifacts.length === 0) {
        return NextResponse.redirect(new URL('/en/archive', request.url));
    }

    const url = new URL(request.url);
    const requestedLocale = url.searchParams.get('locale');
    const locale = requestedLocale === 'hi' ? 'hi' : 'en';
    const selected = artifacts[Math.floor(Math.random() * artifacts.length)];

    return NextResponse.redirect(
        new URL(`/${locale}/discovery/${encodeURIComponent(selected.id)}`, request.url)
    );
}
