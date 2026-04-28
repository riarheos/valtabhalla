export interface TabInfo {
    id:     number | undefined;
    title:  string | undefined;
    url:    string | undefined;
    pinned: boolean;
    access: number | undefined;
}

export interface PrefixTime {
    prefix: string;
    time: number;
}

export enum Message {
    getTabs = "getTabs",
    getPrefixes = "getPrefixes",
    setPrefixes = "setPrefixes",
}
