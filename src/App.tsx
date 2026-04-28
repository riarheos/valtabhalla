import {ConfigProvider, Tabs as AntTabs, theme, Typography} from "antd";
import "./App.css";
import {TabsPage} from "./pages/TabsPage.tsx";
import {SettingsPage} from "./pages/SettingsPage.tsx";
import {useEffect, useState} from "react";

function useSystemTheme() {
    const [isDark, setIsDark] = useState(
        () => window.matchMedia('(prefers-color-scheme: dark)').matches
    );
    useEffect(() => {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

        const handler = (e: MediaQueryListEvent) => {
            setIsDark(e.matches);
        };
        mediaQuery.addEventListener('change', handler);
        return () => mediaQuery.removeEventListener('change', handler);
    }, []);
    return isDark ? theme.darkAlgorithm : theme.defaultAlgorithm;
}

export default function App() {
    const algorithm = useSystemTheme();

    return <ConfigProvider theme={{algorithm}}>
        <Typography.Title level={2}>Valtabhalla</Typography.Title>
        <AntTabs
            defaultActiveKey="1"
            items={[
                {
                    key: "1",
                    label: "Settings",
                    children: <SettingsPage/>,
                },
                {
                    key: "2",
                    label: "Tabs",
                    children: <TabsPage/>,
                },
            ]}
        />
    </ConfigProvider>;
}
