import {Table, type TableProps} from "antd";
import {useEffect, useRef, useState} from "react";
import {Message, type TabInfo} from "../proto/Messages.ts";
import moment from "moment";
import {Purger} from "../proto/Purger.ts";

const demoTabs: TabInfo[] = [
    {
        id: 1,
        title: "Dummy title number 1",
        url: "https://dummy-title-number-1.com/foo/bar/baz",
        pinned: true,
        access: +Date.now(),
    },
    {
        id: 2,
        title: "Dummy title number 2",
        url: "https://dummy-title-number-2.com/foo/bar/baz",
        pinned: false,
        access: +Date.now(),
    },
]


export function TabsPage() {

    const [tabs, setTabs] = useState<TabInfo[]>(window.chrome ? [] : demoTabs);
    const [now, setNow] = useState(0);
    const purger = useRef<Purger>(undefined);

    useEffect(() => {
        if (!window.chrome) {
            purger.current = new Purger([]);
            return;
        }

        chrome.runtime.sendMessage({msg: Message.getPrefixes})
            .then((prefixes) => purger.current = new Purger(prefixes));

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
            render: (text: string) => text.slice(0, 50),
            width: "50%",
        },
        {
            title: "Purge time",
            key: "purgeTime",
            render: (_: string, record: TabInfo) => {
                if (record.pinned) {
                    return "pinned";
                }

                const removeTime = purger.current?.getPurgeTime(record.url, record.access, now) || now;
                return moment(now + removeTime).from(now);
            },
            width: "15%",
        }
    ];

    return <Table dataSource={tabs} columns={columns} size={"medium"} pagination={false} bordered={true} />;
}
