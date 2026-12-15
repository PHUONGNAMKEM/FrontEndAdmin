import { useTranslation } from "react-i18next";
import React, { useEffect } from "react";
import { Table, Card, Typography, Tag, Button, Space, Spin, Alert } from "antd";
import { useSearchParams, useNavigate, useParams } from "react-router-dom";
import { IconWrapper } from "@components/customsIconLucide/IconWrapper";
import { ArrowLeft, StepBack } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import { HeaderOutletContextType } from "src/types/layout/HeaderOutletContextType";
import { usePayrollRunSalaryStore } from "src/stores/payroll/usePayrollRunSalaryStore";
import dayjs from "dayjs";
import { usePDFStore } from "src/stores/report/pdf";

const { Title } = Typography;

export const PayrollRunSalaryPage = () => {
    const { t } = useTranslation();
    const { salaries, meta, loading, error, fetchPayrollRunSalary } =
        usePayrollRunSalaryStore();
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const { id } = useParams(); // lấy id payrollRun

    const currentPage = parseInt(searchParams.get("current") || "1");
    const currentSize = parseInt(searchParams.get("pageSize") || "20");

    // Fetch data 
    useEffect(() => {
        if (id) fetchPayrollRunSalary(id, currentPage, currentSize);
    }, [id, currentPage, currentSize]);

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
                <h2 className="text-xl font-bold text-[var(--text-color)]">
                    {t("payroll.periodDetailCount", { count: meta?.total || 0 })}
                </h2>
            </div>
        );
        return () => setHeaderContent(null);
    }, [setHeaderContent, meta?.total, t]);

    const handlePageChange = (current: number, pageSize: number) => {
        setSearchParams({ current: current.toString(), pageSize: pageSize.toString() });
    };

    const { downloadPayslipEmployee } = usePDFStore();

    const columns = [
        {
            title: t("contract.employeeName"),
            dataIndex: "employeeName",
            key: "employeeName",
            width: 200,
        },
        { title: t("payroll.period"), dataIndex: "period", key: "period", width: 120 },
        {
            title: t("payroll.gross"),
            dataIndex: "gross",
            key: "gross",
            render: (v: number) => `${v.toLocaleString("vi-VN")} ₫`,
            align: "right" as const,
        },
        {
            title: t("payroll.net"),
            dataIndex: "net",
            key: "net",
            render: (v: number) => (
                <Tag color={v >= 0 ? "green" : "red"}>
                    {v.toLocaleString("vi-VN")} ₫
                </Tag>
            ),
            align: "right" as const,
        },
        {
            title: t("common.detail"),
            dataIndex: "details",
            key: "details",
            render: (text: string) => <span style={{ whiteSpace: "pre-line" }}>{text}</span>,
        },
        {
            title: t("payroll.downloadPdf"),
            key: "download",
            width: 120,
            render: (_: any, record: any) => (
                <Button
                    onClick={(e) => {
                        e.stopPropagation();
                        downloadPayslipEmployee(record.id);
                    }}
                >
                    PDF
                </Button>
            ),
        }
    ];

    return (
        <Space direction="vertical" style={{ width: "100%" }}>
            <Title level={4}>{t("payroll.closedListTitle", { period: salaries.length > 0 && salaries[0].period ? dayjs(salaries[0].period).format("MM-YYYY") : "" })}</Title>

            {loading && <Spin tip={t("common.loadingData")} />}

            {error && (
                <Alert
                    message={t("common.loadError")}
                    description={error}
                    type="error"
                    showIcon
                />
            )}

            {!loading && !error && (
                <Table
                    columns={columns}
                    dataSource={salaries}
                    rowKey="id"
                    pagination={{
                        current: meta?.current,
                        total: meta?.total,
                        pageSize: meta?.pageSize,
                        onChange: handlePageChange,
                        showSizeChanger: false,
                    }}
                    onRow={(record) => ({
                        onClick: () => navigate(`/salary/accept/payroll/run/${record.payrollRunId}/salary/${record.id}`)
                    })}

                // salary/accept/payroll/run/ id kỳ lương / salary/ id của bảng lương -> ra được chi tiết của dòng lương đó
                // salary/accept/payroll/run/:runId/salary/:salaryId
                />
            )}
        </Space>
    );
};
