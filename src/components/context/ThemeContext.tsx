import { createContext, useContext, useEffect, useState } from "react";

/**
 * light: nền trắng
 * dark : nền đen trung tính (kiểu shadcn)
 * navy : nền xanh đen (tông #001529 cũ của antd)
 */
export type Theme = 'light' | 'dark' | 'navy';
export const THEMES: Theme[] = ['light', 'dark', 'navy'];

interface ThemeContextType {
    theme: Theme;
    /** true với mọi giao diện nền tối (dark, navy) */
    isDark: boolean;
    toggleTheme: () => void;
    setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const isTheme = (v: unknown): v is Theme => THEMES.includes(v as Theme);

// Đọc theme ngay lúc khởi tạo (không đợi useEffect) để tránh nháy trắng khi tải trang.
// Ưu tiên lựa chọn đã lưu, nếu chưa có thì theo hệ điều hành (prefers-color-scheme).
const getInitialTheme = (): Theme => {
    const saved = localStorage.getItem('theme');
    if (isTheme(saved)) return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
    const [theme, setThemeState] = useState<Theme>(getInitialTheme);
    const isDark = theme !== 'light';

    useEffect(() => {
        localStorage.setItem('theme', theme);
        document.documentElement.setAttribute('data-theme', theme);
        document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    }, [theme, isDark]);

    // Xoay vòng light → dark → navy → light
    const toggleTheme = () => {
        setThemeState(prev => THEMES[(THEMES.indexOf(prev) + 1) % THEMES.length]);
    }

    return (
        <ThemeContext.Provider value={{ theme, isDark, toggleTheme, setTheme: setThemeState }}>
            {children}
        </ThemeContext.Provider>
    );
}

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) throw new Error('useTheme must be used within ThemeProvider');
    return context;
}
