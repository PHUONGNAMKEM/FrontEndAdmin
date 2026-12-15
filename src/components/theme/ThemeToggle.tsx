import { Button, Dropdown } from 'antd';
import type { MenuProps } from 'antd';
import { Check, Moon, MoonStar, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { THEMES, useTheme } from '../context/ThemeContext';
import type { Theme } from '../context/ThemeContext';

const ICONS: Record<Theme, typeof Sun> = {
    light: Sun,
    dark: Moon,
    navy: MoonStar,
};

/** Chọn giao diện: Sáng / Tối / Xanh đen. Lựa chọn được lưu ở localStorage("theme"). */
const ThemeToggle = () => {
    const { theme, setTheme } = useTheme();
    const { t } = useTranslation();
    const CurrentIcon = ICONS[theme];

    const items: MenuProps['items'] = THEMES.map((key) => {
        const Icon = ICONS[key];
        return {
            key,
            icon: <Icon size={16} />,
            label: (
                <span className="flex items-center justify-between gap-4">
                    {t(`common.theme.${key}`)}
                    {theme === key && <Check size={14} />}
                </span>
            ),
        };
    });

    return (
        <Dropdown
            trigger={['click']}
            menu={{
                items,
                // tách các mục ra để nền hover không dính vào mục đang chọn
                style: { display: 'flex', flexDirection: 'column', gap: 4 },
                selectable: true,
                selectedKeys: [theme],
                onClick: ({ key }) => setTheme(key as Theme),
            }}
        >
            <Button
                title={t('common.theme.choose')}
                icon={<CurrentIcon size={18} color="var(--icon-theme-dark-mode)" />}
                className="px-4 py-2 rounded cursor-pointer !bg-[var(--background-icon-theme-dark-mode)]
                !text-[var(--text-color)] hover:!text-[var(--text-color)]"
            >
                {t(`common.theme.${theme}`)}
            </Button>
        </Dropdown>
    );
};

export default ThemeToggle;
