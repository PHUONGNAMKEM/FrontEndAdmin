import { useTranslation } from "react-i18next";
import { Button, Form, FormProps, Input, notification } from "antd";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { changePasswordAPI } from "src/services/api.me.service";

type FieldType = {
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
};

const onFinishFailed: FormProps<FieldType>['onFinishFailed'] = (errorInfo) => {
    console.log('Failed:', errorInfo);
};


export const GuidePage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const onFinish: FormProps<FieldType>['onFinish'] = async (values) => {
        if (values.newPassword !== values.confirmPassword) {
            notification.error({
                message: t("guide.confirmMismatch"),
                description: t("guide.checkNew"),
            });
            return;
        }

        try {
            setLoading(true);
            const res = await changePasswordAPI(values.currentPassword, values.newPassword);
            console.log(">>> check response change pass: ", res);

            if (res?.success && res?.statusCode === 200) {
                notification.success({
                    message: t("guide.changeSuccess"),
                    description: res?.message || t("guide.redirectLogin"),
                });

                // Lưu flag đánh dấu đã đổi mật khẩu lần đầu
                localStorage.setItem("hasChangedPassword", "true");

                setTimeout(() => navigate("/login"), 1200);
            } else {
                notification.error({
                    message: t("guide.changeFailed"),
                    description: res?.message || t("guide.cannotChange"),
                });
            }
        } catch (error: any) {
            console.error("Change password failed:", error);
            notification.error({
                message: t("guide.changeError"),
                description:
                    error?.response?.data?.message ||
                    error?.message ||
                    t("guide.checkOld"),
            });
        } finally {
            setLoading(false);
        }
    };


    return <div style={{ padding: 24, maxWidth: 600, margin: "0 auto" }}>
        <div className="mb-3 title-guide">
            <h1 className="mb-3 text-3xl font-bold text-[var(--text-color)]">{t("guide.title")}</h1>
            <p className="text-[var(--text-color)]">
                {t("guide.intro1")}
                <br />
                {t("guide.intro2")}
            </p>
        </div>

        <Form
            layout="vertical"
            name="changePasswordForm"
            onFinish={onFinish}
            autoComplete="off"
        >
            <Form.Item<FieldType>
                label={<span className="text-[var(--text-color)]">{t("guide.oldPassword")}</span>}
                name="currentPassword"
                rules={[{ required: true, message: t("guide.oldRequired") }]}
            >
                <Input.Password placeholder={t("guide.oldPlaceholder")} />
            </Form.Item>

            <Form.Item<FieldType>
                label={<span className="text-[var(--text-color)]">{t("guide.newPassword")}</span>}
                name="newPassword"
                rules={[
                    { required: true, message: t("guide.newRequired") },
                    { min: 6, message: t("guide.newMin") },
                ]}
            >
                <Input.Password placeholder={t("guide.newPlaceholder")} />
            </Form.Item>

            <Form.Item<FieldType>
                label={<span className="text-[var(--text-color)]">{t("guide.confirmPassword")}</span>}
                name="confirmPassword"
                dependencies={["newPassword"]}
                rules={[
                    { required: true, message: t("guide.confirmRequired") },
                    ({ getFieldValue }) => ({
                        validator(_, value) {
                            if (!value || getFieldValue("newPassword") === value) {
                                return Promise.resolve();
                            }
                            return Promise.reject(new Error(t("guide.confirmNotMatch")));
                        },
                    }),
                ]}
            >
                <Input.Password placeholder={t("guide.confirmPlaceholder")} />
            </Form.Item>

            <Form.Item>
                <Button
                    color="cyan"
                    variant="solid"
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    block
                >
                    {t("guide.submit")}
                </Button>
            </Form.Item>
        </Form>
    </div>
}