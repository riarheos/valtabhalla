import type {PrefixTime} from "./Messages.ts";

export class Purger {
    private static readonly storageKey = "purger";
    private static readonly never = 1000 * 1000 * 1000;
    private static readonly eightHours = 8 * 60 * 60 * 1000;
    private prefixes: PrefixTime[] = [];

    constructor(prefixes: PrefixTime[] | undefined) {
        if (prefixes === undefined) {
            chrome.storage.local.get().then((storage) => {
                this.prefixes = storage[Purger.storageKey] ? JSON.parse(storage[Purger.storageKey] as string) : [];
                console.log(`Loaded ${this.prefixes.length} prefixes`);
            })
        } else {
            this.prefixes = prefixes;
        }
    }

    public getPrefixes() {
        return this.prefixes;
    }

    public async setPrefixes(prefixes: PrefixTime[]) {
        console.log(`Storing ${prefixes.length} prefixes`);
        this.prefixes = prefixes;
        await chrome.storage.local.set({[Purger.storageKey]: JSON.stringify(this.prefixes)});
    }

    // returns in how many milliseconds it will be okay to purge
    public getPurgeDelay(url: string | undefined, accessTime: number | undefined, now: number): number {
        if (!accessTime) return Purger.never;

        if (url) {
            for (const prefix of this.prefixes) {
                if (url.startsWith(prefix.prefix)) {
                    return accessTime + prefix.time * 60000 - now;
                }
            }
        }

        return accessTime + Purger.eightHours - now;
    }
}
