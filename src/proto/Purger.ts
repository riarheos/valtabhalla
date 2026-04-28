export const purgeConfig: {[prefix: string]: number} = {
    "https://www.google.ru/search?q=": 300,
    "https://ya.ru/search/": 300,
    "https://yandex.ru/yandsearch/": 300,
    "https://yandex.zoom.us/j/": 300,
}

const EIGHT_HOURS = 8 * 60 * 60 * 1000;
const NEVER = 1000 * 1000 * 1000;

export function getPurgeTime(url: string | undefined, accessTime: number | undefined, now: number): number {
    if (!accessTime) return NEVER;

    if (url) {
        for (const prefix in purgeConfig) {
            if (url.startsWith(prefix)) {
                return accessTime + purgeConfig[prefix] * 1000 - now;
            }
        }
    }

    return accessTime + EIGHT_HOURS - now;
}
