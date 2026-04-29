import {Purger} from "./proto/Purger.ts";
import {Message, type TabInfo} from "./proto/Messages";

function makeTabInfo(ct: chrome.tabs.Tab): TabInfo {
    return {
        id:     ct.id,
        title:  ct.title,
        url:    ct.url,
        pinned: ct.pinned,
        access: ct.lastAccessed,
    }
}

async function main() {

    const tabs: {[id: number]: TabInfo} = {};
    const debouncers: { [id: number]: number } = {};

    const purger = new Purger(undefined);

    chrome.runtime.onMessage.addListener((request, _, sendResponse) => {
        switch (request.msg) {
            case Message.getTabs:
                sendResponse(Object.values(tabs));
                break;
            case Message.getPrefixes:
                sendResponse(purger.getPrefixes());
                break;
            case Message.setPrefixes:
                purger.setPrefixes(request.data);
                break;
        }
    })

    chrome.tabs.onCreated.addListener((tab) => {
        console.log(`Creating tab ${tab.id}`);
        tabs[tab.id!] = makeTabInfo(tab);
    })

    chrome.tabs.onUpdated.addListener((tabId) => {
        if (debouncers[tabId]) {
            clearTimeout(debouncers[tabId]);
        }
        debouncers[tabId] = setTimeout(async () => {
            console.log(`Updating tab ${tabId}`);
            const tab = await chrome.tabs.get(tabId);
            if (tab) {
                tabs[tabId] = makeTabInfo(tab);
            }
        }, 100);
    })

    chrome.tabs.onRemoved.addListener((tabId) => {
        console.log(`Removing tab ${tabId}`);
        delete tabs[tabId];
    })

    for (const tab of (await chrome.tabs.query({}))) {
        tabs[tab.id!] = makeTabInfo(tab);
    }
    console.log(`Initial tab population: ${Object.keys(tabs).length} tabs found`);

    setInterval(async () => {
        const now = +Date.now();
        console.log(`Starting purge iteration at ${now}`);

        const purge: number[] = [];

        for (const tabId in tabs) {
            if (tabs[tabId].pinned) {
                continue;
            }

            const url = tabs[tabId].url;
            const access = tabs[tabId].access;
            if (purger.getPurgeDelay(url, access, now) < 0) {
                console.log(`Selecting tab ${tabId} for purge (${url?.slice(0, 50)})`);
                purge.push(Number(tabId));
            }
        }

        for (const tabId of purge) {
            await chrome.tabs.remove(tabId);
        }

    }, 30000);

}

main();
