import { Button } from 'antd';
import { useTheme } from '../context/ThemeContext';
import { MoonStar, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const ThemeToggle = () => {
    const { theme, toggleTheme } = useTheme();
    const { t } = useTranslation();

    return (
        <>
            <Button
                onClick={toggleTheme}
                icon={
                    theme === "light"
                        ? <MoonStar size={18} color="var(--icon-theme-dark-mode)" />
                        : <Sun size={18} color="var(--icon-theme-dark-mode)" />
                }
                className="px-4 py-2 rounded cursor-pointer !bg-[var(--background-icon-theme-dark-mode)]
                !text-[var(--text-color)] hover:!text-[var(--text-color)]"
            >
                {theme === "light" ? t('common.theme.dark') : t('common.theme.light')}
            </Button>
        </>
    );
};

export default ThemeToggle;
