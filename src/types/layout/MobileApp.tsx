import { useTranslation } from "react-i18next";

const MobileApp = () => {
    const { t } = useTranslation();
    return (
        <div style={{ padding: 20, textAlign: "center" }} className="flex flex-col items-center justify-center min-h-screen">
            <h2>{t("error.mobileTitle")}</h2>
            <p>{t("error.mobileDesc")}</p>
        </div>
    );
};

export default MobileApp;
