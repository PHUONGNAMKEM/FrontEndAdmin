import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import "dayjs/locale/en";

/**
 * Bản dịch tách theo khu vực: locales/<ngôn ngữ>/<khu vực>.json
 * Ví dụ locales/vi/employee.json → dùng t("employee.title").
 */
type Dict = Record<string, unknown>;
const viFiles = import.meta.glob<Dict>("./locales/vi/*.json", { eager: true, import: "default" });
const enFiles = import.meta.glob<Dict>("./locales/en/*.json", { eager: true, import: "default" });

const toResource = (files: Record<string, Dict>) =>
    Object.fromEntries(
        Object.entries(files).map(([path, data]) => [path.split("/").pop()!.replace(".json", ""), data])
    );

export type AppLanguage = "vi" | "en";
export const LANGUAGES: AppLanguage[] = ["vi", "en"];
const STORAGE_KEY = "lang";

const saved = localStorage.getItem(STORAGE_KEY);
const initial: AppLanguage = saved === "en" || saved === "vi" ? saved : "vi";

const syncSideEffects = (lng: string) => {
    const lang: AppLanguage = lng === "en" ? "en" : "vi";
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.setAttribute("lang", lang);
    dayjs.locale(lang);
};

i18n.use(initReactI18next).init({
    resources: {
        vi: { translation: toResource(viFiles) },
        en: { translation: toResource(enFiles) },
    },
    lng: initial,
    fallbackLng: "vi",
    interpolation: { escapeValue: false },
});

syncSideEffects(initial);
i18n.on("languageChanged", syncSideEffects);

/** Locale cho toLocaleString / toLocaleDateString / Intl theo ngôn ngữ đang chọn. */
export const currentLocale = () => (i18n.language === "en" ? "en-US" : "vi-VN");

export default i18n;
