import { Button, Form, FormProps, Input, notification } from "antd";
import { useForgotPasswordStore } from "src/stores/auth/useForgotPasswordStore";
import { useTranslation } from "react-i18next";

type FieldType = {
    email?: string;
};

export const ResetPasswordPage = () => {
    const [form] = Form.useForm<FieldType>();
    const { t } = useTranslation();
    const { forgotPassword, loading } = useForgotPasswordStore();

    const onFinish: FormProps<FieldType>["onFinish"] = async (values) => {
        if (!values.email) return;

        try {
            await forgotPassword({ email: values.email });
            notification.success({
                message: t("resetPassword.success"),
                description: t("resetPassword.successDesc"),
            });
            form.resetFields();
        } catch {
            notification.error({
                message: t("resetPassword.failed"),
                description: t("resetPassword.failedDesc"),
            });
        }
    };

    const onFinishFailed: FormProps<FieldType>["onFinishFailed"] = (errorInfo) => {
        console.log("Failed:", errorInfo);
    };

    return (
        <>
            <p className="mb-6 text-3xl">{t("resetPassword.title")}</p>

            <Form
                form={form}
                name="reset-password"
                labelCol={{ span: 8 }}
                wrapperCol={{ span: 16 }}
                style={{ maxWidth: 600 }}
                onFinish={onFinish}
                onFinishFailed={onFinishFailed}
                autoComplete="off"
            >
                <Form.Item<FieldType>
                    label="Email"
                    name="email"
                    rules={[
                        { required: true, message: t("resetPassword.emailRequired") },
                        { type: "email", message: t("resetPassword.emailInvalid") },
                    ]}
                >
                    <Input placeholder="user@example.com" />
                </Form.Item>

                <Form.Item label={null} wrapperCol={{ offset: 8, span: 16 }}>
                    <Button type="primary" htmlType="submit" loading={loading}>
                        {t("resetPassword.submit")}
                    </Button>
                </Form.Item>
            </Form>
        </>
    );
};