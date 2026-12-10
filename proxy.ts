import createMiddleware from 'next-intl/middleware';

const intlProxy = createMiddleware({
    locales: ['en', 'hi'],
    defaultLocale: 'en',
    localePrefix: 'always',
});

export default intlProxy;

// Route every page request through locale routing, including unprefixed paths
// such as /archive. API endpoints and static assets stay outside the proxy.
export const config = {
    matcher: ['/((?!api|trpc|_next|_vercel|.*\\..*).*)'],
};
