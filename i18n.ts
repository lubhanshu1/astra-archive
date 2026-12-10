import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';

const messageLoaders = {
    en: () => import('./messages/en.json'),
    hi: () => import('./messages/hi.json'),
};

export default getRequestConfig(async ({ locale }) => {
    if (!locale || !(locale in messageLoaders)) notFound();

    const selectedLocale = locale as keyof typeof messageLoaders;
    const messages = await messageLoaders[selectedLocale]();

    return {
        locale: selectedLocale,
        messages: messages.default,
    };
});
