import { useEffect, useMemo } from "react";
import { ConfigProvider, theme as antdTheme } from "antd";
import type { ThemeConfig } from "antd";
import viVN from "antd/locale/vi_VN";
import enUS from "antd/locale/en_US";
import { createTheme, ThemeProvider as MuiThemeProvider } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import { useTheme } from "./ThemeContext";
import type { Theme } from "./ThemeContext";
import StarfieldBackground from "../theme/StarfieldBackground";

/**
 * Bảng màu tối trung tính kiểu shadcn (neutral), không pha xanh.
 * Giữ khớp với $dark-theme trong styles/variable.scss.
 */
const DARK = {
    background: "#0a0a0a",
    card: "#171717",
    popover: "#1c1c1c",
    muted: "#262626",
    accent: "#1f1f1f",
    border: "#262626",
    input: "#333333",
    foreground: "#fafafa",
    mutedForeground: "#a1a1a1",
};

/** Token antd cho giao diện Tối (đen trung tính) */
const darkConfig: ThemeConfig = {
    algorithm: antdTheme.darkAlgorithm,
    token: {
        colorBgBase: DARK.background,
        colorBgLayout: DARK.background,
        colorBgContainer: DARK.card,
        colorBgElevated: DARK.popover,
        colorBorder: DARK.input,
        colorBorderSecondary: DARK.border,
        colorText: DARK.foreground,
        colorTextSecondary: DARK.mutedForeground,
    },
    components: {
        Layout: {
            bodyBg: DARK.background,
            headerBg: DARK.background,
            siderBg: DARK.background,
            triggerBg: DARK.background,
        },
        Menu: {
            darkItemBg: DARK.background,
            darkSubMenuItemBg: DARK.background,
            darkPopupBg: DARK.popover,
            darkItemColor: DARK.mutedForeground,
            darkItemHoverBg: DARK.accent,
            darkItemHoverColor: DARK.foreground,
            darkItemSelectedBg: DARK.muted,
            darkItemSelectedColor: DARK.foreground,
            darkGroupTitleColor: DARK.mutedForeground,
        },
    },
};

/**
 * Token antd cho giao diện Xanh đen: tông #001529 mặc định của antd
 * (menu giữ nền xanh đen, mục đang chọn màu xanh dương).
 * Giữ khớp với $navy-theme trong styles/variable.scss.
 */
const NAVY = {
    background: "#001529",
    card: "#0b2239",
};
const navyConfig: ThemeConfig = {
    algorithm: antdTheme.darkAlgorithm,
    token: {
        colorBgBase: NAVY.background,
        colorBgLayout: NAVY.background,
        colorBgContainer: NAVY.card,
        colorBgElevated: "#102a44",
        colorBorder: "#2a4562",
        colorBorderSecondary: "#1d3550",
    },
    // Khung ngoài (layout, sider, menu) trong suốt để thấy nền trời sao
    // (StarfieldBackground + gradient ở body). Card, bảng, modal vẫn nền đặc.
    components: {
        Layout: {
            bodyBg: "transparent",
            headerBg: "transparent",
            siderBg: "transparent",
            triggerBg: "transparent",
        },
        Menu: {
            darkItemBg: "transparent",
            darkSubMenuItemBg: "rgba(0, 10, 24, 0.35)",
            darkPopupBg: "#102a44",
        },
    },
};

const lightConfig: ThemeConfig = { algorithm: antdTheme.defaultAlgorithm };

const ANTD_CONFIG: Record<Theme, ThemeConfig> = {
    light: lightConfig,
    dark: darkConfig,
    navy: navyConfig,
};

const MUI_BACKGROUND: Partial<Record<Theme, { default: string; paper: string }>> = {
    dark: { default: DARK.background, paper: DARK.card },
    navy: { default: NAVY.background, paper: NAVY.card },
};

/**
 * Đồng bộ giao diện (sáng / tối / xanh đen) và ngôn ngữ cho antd + MUI.
 */
export const AppProviders = ({ children }: { children: React.ReactNode }) => {
    const { theme } = useTheme();
    const { i18n } = useTranslation();
    const isDark = theme !== "light";
    const locale = i18n.language === "en" ? enUS : viVN;
    const antdConfig = ANTD_CONFIG[theme];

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
                    ...(MUI_BACKGROUND[theme] ? { background: MUI_BACKGROUND[theme] } : {}),
                },
            }),
        [theme, isDark]
    );

    return (
        <ConfigProvider theme={antdConfig} locale={locale}>
            <MuiThemeProvider theme={muiTheme}>
                <StarfieldBackground />
                {children}
            </MuiThemeProvider>
        </ConfigProvider>
    );
};
