import { useEffect, useMemo } from "react";
import { ConfigProvider, theme as antdTheme } from "antd";
import type { ThemeConfig } from "antd";
import viVN from "antd/locale/vi_VN";
import enUS from "antd/locale/en_US";
import { createTheme, ThemeProvider as MuiThemeProvider } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import { useTheme } from "./ThemeContext";

/**
 * Đồng bộ dark/light và ngôn ngữ cho antd + MUI.
 * Màu tối khớp với tông #001529 của sider/header (xem styles/variable.scss).
 */
export const AppProviders = ({ children }: { children: React.ReactNode }) => {
    const { theme } = useTheme();
    const { i18n } = useTranslation();
    const isDark = theme === "dark";
    const locale = i18n.language === "en" ? enUS : viVN;

    const antdConfig = useMemo<ThemeConfig>(
        () => ({
            algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
            token: isDark
                ? {
                    colorBgBase: "#001529",
                    colorBgLayout: "#001529",
                    colorBgContainer: "#0b2239",
                    colorBgElevated: "#102a44",
                    colorBorder: "#2a4562",
                    colorBorderSecondary: "#1d3550",
                }
                : {},
        }),
        [isDark]
    );

    // message.xxx / Modal.confirm / notification (hàm tĩnh) không đọc context,
    // nên cấu hình riêng để chúng cũng theo theme + ngôn ngữ.
    useEffect(() => {
        ConfigProvider.config({
            holderRender: (children) => (
                <ConfigProvider theme={antdConfig} locale={locale}>
                    {children}
                </ConfigProvider>
            ),
        });
    }, [antdConfig, locale]);

    const muiTheme = useMemo(
        () =>
            createTheme({
                palette: {
                    mode: isDark ? "dark" : "light",
                    ...(isDark ? { background: { default: "#001529", paper: "#0b2239" } } : {}),
                },
            }),
        [isDark]
    );

    return (
        <ConfigProvider theme={antdConfig} locale={locale}>
            <MuiThemeProvider theme={muiTheme}>{children}</MuiThemeProvider>
        </ConfigProvider>
    );
};
