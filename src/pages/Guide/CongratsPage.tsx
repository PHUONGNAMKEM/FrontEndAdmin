import { useTranslation } from "react-i18next";
import { Button, message, Result } from "antd"
import { Link } from "react-router-dom";

export const CongratsPage = () => {
    const { t } = useTranslation();
    return (
        <div>
            <Result
                className="text-[var(--text-color)]"
                status="success"
                title={<span className="text-[var(--text-color)]">{t("guide.congratsTitle")}</span>}
                subTitle={<span className="text-[var(--text-color)]">{t("guide.congratsSub")}
                    {/* <a href="https://huongdantruycap.mobile">https://huongdantruycap.mobile</a> */}
                </span>}
                extra={[
                    <Button type="primary" key="console" onClick={() => message.info(t("guide.followInfo"))}>
                        Follow up
                    </Button>,
                ]}
            />
            <div className="flex items-center justify-around text-xl text-center tutorial-mobile-app text-[var(--text-color)]">
                <img src="/images/phone.svg" alt="" className="w-[50%]" />
                <div>
                    {/* <p>Bước 1: Truy cập vào đường link: {<Link to="https://huongdantruycap.mobile">https://huongdantruycap.mobile</Link>}</p> */}
                    <div className="max-w-md mx-auto">
                        <div className="p-5 mb-2 bg-[var(--surface)] border shadow-sm rounded-2xl border-[var(--border-default)]">
                            <div className="flex items-start gap-3">

                                <div className="flex-1">
                                    <p className="text-base font-semibold text-[var(--text-color)]">
                                        {t("guide.step1")}
                                    </p>
                                    <p className="mt-1 text-sm text-[var(--text-muted)]">
                                        {t("guide.step1Desc")}
                                    </p>
                                </div>
                            </div>

                            <div className="flex justify-center mt-4">
                                <div className="p-4 rounded-xl bg-[var(--surface-muted)] ring-1 ring-[var(--border-default)]">
                                    <img
                                        className="object-contain w-56 h-56 rounded-lg"
                                        src="/images/qrMobile.jpg"
                                        alt="QR Code"
                                        loading="lazy"
                                    />
                                </div>
                            </div>

                            <div className="mt-4 text-xs text-center text-[var(--text-muted)]">
                                {t("guide.scanTip")}
                            </div>
                        </div>
                    </div>
                    <p className="text-base font-semibold text-[var(--text-color)]">
                        {t("guide.step2")}
                    </p>
                    <p className="text-base font-semibold text-[var(--text-color)]">
                        {t("guide.step3")}
                    </p>
                </div>
            </div>
            <div>
                <img src="/images/Overcome-bro.svg" alt="" className="w-[40%] m-auto mt-10" />
                <p className="text-base font-semibold text-[var(--text-color)] text-center">
                    {t("guide.goodLuck")}
                </p>
            </div>
        </div>
    );

}