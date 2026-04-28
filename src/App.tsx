import {useEffect, useState} from "react";
import type {TabInfo} from "./proto/Messages.ts";
import {Table, Typography} from "antd";
import "./App.css";
import moment from "moment";
import {getPurgeTime} from "./proto/Purger.ts";

export default function App() {

    const [tabs, setTabs] = useState<TabInfo[]>([]);
    const [now, setNow] = useState(0);

    useEffect(() => {
        if (!window.chrome) return;

        const timer = setInterval(async () => {
            console.log("querying tabs");
            const items = await chrome.runtime.sendMessage({msg: "getTabs"});
            setTabs(items);
            setNow(+Date.now());
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const columns = [
        {
            title: "Title",
            dataIndex: "title",
            render: (text: string) => text.slice(0, 20),
        },
        {
            title: "URL",
            dataIndex: "url",
            render: (text: string) => text.slice(0, 20),
        },
        {
            title: "Purge time",
            dataIndex: "access",
            render: (_: string, record: TabInfo) => {
                if (record.pinned) {
                    return "pinned";
                }

                const removeTime = getPurgeTime(record.url, record.access, now);
                return moment(now + removeTime).from(now);
            }
        }
    ]

    return <>
        <Typography.Title level={1}>Tabs</Typography.Title>
        <Table dataSource={tabs} columns={columns} pagination={false} />
    </>;
}
