import {useEffect, useRef, useState} from "react";
import {Message, type PrefixTime} from "../proto/Messages.ts";
import {Input, Table, type TableProps} from "antd";


export function SettingsPage() {
    const [settings, setSettingsInternal] = useState<PrefixTime[]>([]);
    const debounceTimer = useRef<number>(null);

    useEffect(() => {
        if (!window.chrome) return;

        chrome.runtime.sendMessage({msg: Message.getPrefixes})
            .then((prefixes) => setSettingsInternal(prefixes));
    }, []);

    const setSettings = (newSets: PrefixTime[]) => {
        setSettingsInternal(newSets);

        if (debounceTimer.current) clearTimeout(debounceTimer.current);
        debounceTimer.current = setTimeout(async () => {
            await chrome.runtime.sendMessage({msg: Message.setPrefixes, data: newSets});
        }, 500);
    }

    const changeSettings = (oldPrefix: string, newPrefix: string, ttl: number) => {
        // names are the same, ttl must have changed
        if (oldPrefix === newPrefix) {
            for (const i in settings) {
                if (settings[i].prefix === oldPrefix) {
                    setSettings([
                        ...settings.slice(0, Number(i)),
                        {prefix: oldPrefix, time: ttl},
                        ...settings.slice(Number(i) + 1),
                    ]);
                }
            }
            return;
        }

        // new record
        if (oldPrefix === "") {
            setSettings([...settings, {prefix: newPrefix, time: ttl}]);
            return;
        }

        // remove record without url
        if (newPrefix === "") {
            setSettings(settings.filter((s) => s.prefix !== oldPrefix));
            return;
        }

        // update url in existing record
        for (const i in settings) {
            if (settings[i].prefix === oldPrefix) {
                setSettings([
                    ...settings.slice(0, Number(i)),
                    {prefix: newPrefix, time: ttl},
                    ...settings.slice(Number(i) + 1),
                ]);
            }
        }
    };

    const columns: TableProps<PrefixTime>['columns'] = [
        {
            title: "Prefix",
            key: "prefix",
            dataIndex: "prefix",
            render: (text: string, record) =>
                <Input value={text}
                       onChange={v => {changeSettings(record.prefix, v.target.value, record.time)}}
                       variant={"underlined"}
                       placeholder={"Prefix, i.e. https://www.google.com/search"} />
        },
        {
            title: "Time, minutes",
            key: "time",
            dataIndex: "time",
            width: "10em",
            render: (text: string, record) =>
                <Input value={text}
                       type={"number"}
                       onChange={v => {changeSettings(record.prefix, record.prefix, Number(v.target.value))}}
                       variant={"underlined"} />
        }
    ];

    const ds: PrefixTime[] = Object.assign([], settings)
    ds.push({
        prefix: "",
        time: 5,
    });

    return <>
        <Table dataSource={ds} columns={columns} size="medium" pagination={false} bordered={true} rowKey={"prefix"} />
    </>;
}
