import { useTranslation } from "react-i18next";
import React, { useEffect } from "react";
import { Card, Typography, Descriptions, Table, Tag, Button, Space, Spin, Alert } from "antd";
import { useParams, useNavigate } from "react-router-dom";
import { IconWrapper } from "@components/customsIconLucide/IconWrapper";
import { ArrowLeft, StepBack } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import { HeaderOutletContextType } from "src/types/layout/HeaderOutletContextType";
import { usePayrollRunSalaryDetailStore } from "src/stores/payroll/usePayrollRunSalaryDetailStore";

const { Title, Text } = Typography;

export const PayrollRunSalaryDetailPage = () => {
    const { t } = useTranslation();
    const { detail, loading, error, fetchPayrollRunSalaryDetail } =
        usePayrollRunSalaryDetailStore();
    const { salaryId } = useParams(); // đường dẫn sẽ như sau: /payroll/run/:runId/salary/:salaryId
    const navigate = useNavigate();

    useEffect(() => {
        if (salaryId) fetchPayrollRunSalaryDetail(salaryId);
    }, [salaryId]);

    // Header context
    const { setHeaderContent } = useOutletContext<HeaderOutletContextType>();
    useEffect(() => {
        setHeaderContent(
            <div className="flex items-center gap-2">
                <Button
                    icon={<IconWrapper Icon={StepBack} className="!mt-2.5" />}
                    onClick={() => navigate(-1)}
                >
                    {t("common.goBack")}
                </Button>
                <h2 className="text-xl font-bold text-[var(--text-color)]">{t("payroll.detail.title")}</h2>
            </div>
        );
        return () => setHeaderContent(null);
    }, [setHeaderContent, t]);

    if (loading) return <Spin tip={t("payroll.detail.loading")} />;
    if (error) return <Alert message={t("common.loadError")} description={error} type="error" />;

    if (!detail) return <p>{t("payroll.detail.noData")}</p>;

    const { employee, payroll, items } = detail;

    const columns = [
        { title: t("payroll.detail.type"), dataIndex: "type", key: "type", render: (t: string) => t.toUpperCase() },
        {
            title: t("payroll.detail.amount"),
            dataIndex: "amount",
            key: "amount",
            align: "right" as const,
            render: (v: number) => (
                <Tag color={v >= 0 ? "green" : "red"}>
                    {v.toLocaleString("vi-VN")} ₫
                </Tag>
            ),
        },
        { title: t("common.note"), dataIndex: "note", key: "note" },
    ];

    return (
        <Card style={{ padding: 20, borderRadius: 8 }}>
            <Space direction="vertical" style={{ width: "100%" }} size="large">
                <Title level={4}>{t("salary.table.employeeInfo")}</Title>
                <Descriptions bordered column={2}>
                    <Descriptions.Item label={t("employee.code")}>{employee.code}</Descriptions.Item>
                    <Descriptions.Item label={t("employee.fullName")}>{employee.fullName}</Descriptions.Item>
                    <Descriptions.Item label={t("payroll.period")}>{payroll.period}</Descriptions.Item>
                    <Descriptions.Item label={t("payroll.detail.workDetail")}>{payroll.detailsJson}</Descriptions.Item>
                </Descriptions>

                <Title level={4}>{t("payroll.detail.summary")}</Title>
                <Descriptions bordered column={2}>
                    <Descriptions.Item label={t("payroll.gross")}>
                        {payroll.grossSalary.toLocaleString("vi-VN")} ₫
                    </Descriptions.Item>
                    <Descriptions.Item label={t("payroll.net")}>
                        <Tag color={payroll.netSalary >= 0 ? "green" : "red"}>
                            {payroll.netSalary.toLocaleString("vi-VN")} ₫
                        </Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label={t("payroll.detail.earnings")}>
                        {payroll.totalEarnings.toLocaleString("vi-VN")} ₫
                    </Descriptions.Item>
                    <Descriptions.Item label={t("payroll.detail.deductions")}>
                        <Tag color="volcano">
                            {payroll.totalDeductions.toLocaleString("vi-VN")} ₫
                        </Tag>
                    </Descriptions.Item>
                </Descriptions>

                <Title level={4}>{t("payroll.detail.items")}</Title>
                <Table
                    columns={columns}
                    dataSource={items}
                    rowKey="itemId"
                    pagination={false}
                    bordered
                />
            </Space>
        </Card>
    );
};
