import {Table, type TableProps} from "antd";
import {useEffect, useState} from "react";
import {Message, type PrefixTime, type TabInfo} from "../proto/Messages.ts";
import moment from "moment";
import {Purger} from "../proto/Purger.ts";


export function TabsPage() {

    const [tabs, setTabs] = useState<TabInfo[]>([]);
    const [now, setNow] = useState(+new Date());
    const [purger, setPurger] = useState<Purger>(new Purger([]));

    useEffect(() => {
        if (!window.chrome) return;

        chrome.runtime.sendMessage({msg: Message.getPrefixes})
            .then((prefixes: PrefixTime[]) => {
                console.log(`Initializing purger with ${prefixes.length} prefixes`);
                setPurger(new Purger(prefixes));
            });

        const timer = setInterval(async () => {
            console.log("querying tabs");
            const items = await chrome.runtime.sendMessage({msg: Message.getTabs});
            setTabs(items);
            setNow(+Date.now());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const columns: TableProps<TabInfo>['columns'] = [
        {
            title: "Title",
            key: "title",
            dataIndex: "title",
            render: (text: string) => text.slice(0, 50),
            width: "35%",
        },
        {
            title: "URL",
            key: "url",
            dataIndex: "url",
            render: (text: string) => text.slice(0, 75),
            width: "50%",
        },
        {
            title: "Purge time",
            key: "purgeTime",
            render: (_: string, record: TabInfo) => {
                if (record.pinned) {
                    return "pinned";
                }

                const delay = purger.getPurgeDelay(record.url, record.access, now);
                return moment(now + delay).from(now);
            },
            width: "15%",
        }
    ];

    const sortedTabs = [...tabs];
    sortedTabs.sort((a, b) => {
        if (a.pinned && b.pinned) {
            return a.title! < b.title! ? -1 : 1;
        }
        if (a.pinned && !b.pinned) return 1;
        if (!a.pinned && b.pinned) return -1;

        const at = purger.getPurgeDelay(a.url, a.access, now);
        const bt = purger.getPurgeDelay(b.url, b.access, now);
        return at < bt ? -1 : 1;
    });

    return <Table dataSource={sortedTabs} columns={columns} size={"medium"} pagination={false} rowKey={"id"} bordered={true} />;
}
