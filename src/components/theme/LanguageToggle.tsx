import { Button } from 'antd';
import { Languages } from 'lucide-react';
import { useTranslation } from 'react-i18next';

/** Nút chuyển ngôn ngữ Việt ↔ Anh. Lựa chọn được lưu ở localStorage("lang"). */
const LanguageToggle = () => {
    const { i18n, t } = useTranslation();
    const isEn = i18n.language === 'en';

    return (
        <Button
            onClick={() => i18n.changeLanguage(isEn ? 'vi' : 'en')}
            title={t('common.language.switch')}
            icon={<Languages size={18} color="var(--icon-theme-dark-mode)" />}
            className="px-4 py-2 rounded cursor-pointer !bg-[var(--background-icon-theme-dark-mode)]
                !text-[var(--text-color)] hover:!text-[var(--text-color)]"
        >
            {isEn ? 'VI' : 'EN'}
        </Button>
    );
};

export default LanguageToggle;
