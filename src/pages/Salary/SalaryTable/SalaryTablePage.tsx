import { useTranslation } from "react-i18next";
import React, { useEffect, useState } from "react";
import {
    Table,
    Card,
    Descriptions,
    Space,
    Typography,
    Button,
    Tag,
    Pagination,
    Dropdown,
    DatePicker,
    message,
    Popconfirm,
    Select,
} from "antd";
import { IconWrapper } from "@components/customsIconLucide/IconWrapper";
import { RefreshCcw, PanelLeft, AlignJustify, Icon, Ellipsis, NotebookTabs, BadgeCheck } from "lucide-react";
import { useSearchParams, useOutletContext, useNavigate } from "react-router-dom";
import { HeaderOutletContextType } from "src/types/layout/HeaderOutletContextType";
import { useSalaryTableStore } from "src/stores/useSalaryTableStore";
import { SalaryRecord } from "src/types/salary/SalaryRecord";
import { useEmployeeStore } from "src/stores/useEmployeeStore";
import dayjs from "dayjs";
import './SalaryTablePage.scss';
import { usePayrollRunStore } from "src/stores/payroll/usePayrollRunStore";
import { PayrollRun } from "src/types/payroll/PayrollRun";
import { useDepartmentStore } from "src/stores/useDepartmentStore";

const { Title } = Typography;
const { MonthPicker } = DatePicker;

export const SalaryTablePage = () => {
    const { t } = useTranslation();
    const { salaryRecords, fetchSalaryTable, fetchSalaryAll, meta, finalBatchSalary } = useSalaryTableStore();
    const [viewMode, setViewMode] = useState<"list" | "detail">("list");
    const [selectedRecord, setSelectedRecord] = useState<SalaryRecord | null>(null);
    const [loading, setLoading] = useState(false);
    const [searchParams, setSearchParams] = useSearchParams();
    const { departments = [], fetchDepartment, meta: metaDepartment } = useDepartmentStore();
    const [departmentId, setDepartmentId] = useState<string | undefined>(
        searchParams.get("departmentId") || undefined
    );

    // const employeeId = "776EC5CF-8349-4EB9-A6EC-73C75A7C58DB";
    // const month = "2025-10";
    const [month, setMonth] = useState(dayjs());
    const { employees, meta: metaEmployee, fetchEmployees } = useEmployeeStore();

    const currentPage = parseInt(searchParams.get("current") || "1");
    const currentSize = parseInt(searchParams.get("pageSize") || "10");

    // Fetch Employees
    useEffect(() => {
        fetchEmployees(currentPage, metaEmployee?.total);
        fetchDepartment?.(1, metaDepartment?.total);
    }, [currentPage, metaEmployee?.total]);

    useEffect(() => {
        console.log("Fetching salary table total:", meta);
        fetchSalaryAll(month.format("YYYY-MM"), currentPage, currentSize, departmentId);
    }, [month, currentPage, currentSize, departmentId]);

    const handlePageChange = (current: number, pageSize: number) => {
        // setSearchParams({
        //     current: current.toString(),
        //     pageSize: pageSize.toString(),
        // });
        // để giữ departmentId trên Url 
        const params: Record<string, string> = {
            current: current.toString(),
            pageSize: pageSize.toString(),
        };
        if (departmentId) params.departmentId = departmentId;
        setSearchParams(params);
    };

    // Header
    const { setHeaderContent } = useOutletContext<HeaderOutletContextType>();
    useEffect(() => {
        setHeaderContent(
            <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-[var(--text-color)]">
                    {t("salary.table.header", { month: month.format("MM/YYYY"), count: salaryRecords?.length ?? 0 })}
                </h2>
            </div>
        );
        return () => setHeaderContent(null);
    }, [setHeaderContent, meta?.total, t]);

    const columns = [
        {
            title: "STT",
            key: "index",
            // width: 70,
            // render (text, record, index)
            render: (_: any, __: any, index: number) => index + 1,
        },
        {
            title: t("salary.table.employee"),
            dataIndex: ["thongTinNhanVien", "fullName"],
            key: "fullName",
        },
        {
            title: t("contract.contractType"),
            dataIndex: ["thongTinNhanVien", "contractType"],
            key: "contractType",
            render: (text: string) => <Tag color="blue">{text === "FT" ? t("contract.type.fullTime") : text === "PT" ? t("contract.type.partTime") : text === "Intern" ? t("contract.type.internLong") : text === "Probation" ? t("contract.type.probation") : text === "FixedTerm" ? t("contract.type.fixedTerm") : t("contract.type.seasonal")}</Tag>,
        },
        {
            title: t("contract.basicSalary"),
            dataIndex: ["thongTinNhanVien", "basicSalary"],
            key: "basicSalary",
            render: (value: number) => value.toLocaleString("vi-VN") + " đ",
        },
        {
            title: t("contract.insuranceSalary"),
            dataIndex: ["thongTinNhanVien", "insuranceSalary"],
            key: "insuranceSalary",
            render: (value: number) => value.toLocaleString("vi-VN") + " đ",
        },
        {
            title: t("salary.table.netSalary"),
            dataIndex: ["luong", "luongThucNhan"],
            key: "luongThucNhan",
            render: (value: number) => value.toLocaleString("vi-VN") + " đ",
        },
    ];

    const items = [
        {
            label: t("salary.table.dailyDetail"),
            key: '1',
            icon: <IconWrapper Icon={NotebookTabs} className="!mr-2 !ml-0 !mb-0 !mt-0" size={24} />,
        },
    ];

    const navigate = useNavigate();

    // Lấy ra danh sách kỳ lương đã chốt rồi
    const { payrollRuns } = usePayrollRunStore();
    const [isMonthProcessed, setIsMonthProcessed] = useState(false); // kiểm tra trạng thái tháng hiện tại - xem chốt chưa

    // Kiểm tra nếu trong danh sách kỳ lương đã chốt mà mình MonthPicker vô tháng đã chốt đó -> thì hiển thị tháng này đã chốt rồi
    useEffect(() => {
        const monthStr = month.format("YYYY-MM");
        const exists = payrollRuns?.some(
            (run) => run.period === monthStr && run.status === "processed"
        );
        setIsMonthProcessed(exists);
    }, [payrollRuns, month]);

    const confirmFinishBatchSalary = async () => {
        try {
            setLoading(true);
            const monthInput = month.format("YYYY-MM");
            const res = await finalBatchSalary!(monthInput);

            message.success({
                content: t("salary.table.closeSuccess", { month: month.format("MM/YYYY") }),
                duration: 3,
            });

            // Load lại bảng lương
            await fetchSalaryAll(monthInput, currentPage, currentSize, departmentId);

        } catch (err: any) {
            message.error(err?.message || t("salary.table.closeFailed"));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ background: "var(--surface)", padding: 16, borderRadius: 8 }}>
            {/* ===== HEADER TOOLBAR ===== */}
            <div className="flex justify-between mb-4">
                <Space>
                    <Button
                        size="large"
                        type={viewMode === "list" ? "primary" : "default"}
                        icon={
                            <IconWrapper
                                Icon={AlignJustify}
                                color={viewMode === "list" ? "#fff" : undefined}
                            />
                        }
                        onClick={() => setViewMode("list")}
                    />
                    <Button
                        size="large"
                        type={viewMode === "detail" ? "primary" : "default"}
                        icon={
                            <IconWrapper
                                Icon={PanelLeft}
                                color={viewMode === "detail" ? "#fff" : undefined}
                            />
                        }
                        onClick={() => setViewMode("detail")}
                        disabled={!selectedRecord}
                    />
                </Space>

                <Space>
                    <MonthPicker
                        size="large"
                        allowClear={false}
                        value={month}
                        format="MM/YYYY"
                        onChange={(month) => {
                            if (month) setMonth(month);
                        }}
                    />
                    <Select
                        size="large"
                        allowClear
                        placeholder={t("employee.departmentShort")}
                        style={{ minWidth: 220 }}
                        value={departmentId}
                        options={departments.map((d: any) => ({
                            label: d.name,
                            value: d.id,
                        }))}
                        onChange={(v) => {
                            setDepartmentId(v);
                            const params: Record<string, string> = {
                                current: "1",
                                pageSize: currentSize.toString(),
                            };
                            if (v) params.departmentId = v;
                            setSearchParams(params);
                        }}
                    />
                    <Button
                        size="large"
                        icon={<IconWrapper Icon={RefreshCcw} />}
                        onClick={() => {
                            fetchSalaryAll(month.format("YYYY-MM"), currentPage, currentSize, departmentId);
                        }}
                        loading={loading}
                    >
                        {t("common.refresh")}
                    </Button>

                    {isMonthProcessed ? (
                        <Tag color="green" style={{ fontSize: 16, padding: "8px 16px" }}>
                            {t("salary.table.alreadyClosed", { month: month.format("MM/YYYY") })}
                        </Tag>
                    ) : (
                        <Popconfirm
                            title={t("salary.table.closeConfirm", { month: month.format("MM/YYYY") })}
                            onConfirm={confirmFinishBatchSalary}
                            okText={t("salary.table.closeOk")}
                            cancelText={t("common.cancel")}
                        >
                            <Button
                                // className="btn-finish-batch-salary"
                                size="large"
                                icon={<IconWrapper Icon={BadgeCheck} color="#1677ff" />}
                                loading={loading}
                            >
                                {t("salary.table.closeMonth")}
                            </Button>
                        </Popconfirm>
                    )}

                </Space>
            </div>

            {/* ===== VIEW MODE ===== */}
            {
                viewMode === "list" ? (
                    <Table
                        columns={columns}
                        dataSource={salaryRecords}
                        rowKey={(record) => record.thongTinNhanVien.employeeId}
                        loading={loading}
                        pagination={{
                            current: currentPage,
                            pageSize: currentSize,
                            total: meta?.total || 0,
                            onChange: handlePageChange,
                        }}
                        onRow={(record) => ({
                            onClick: () => {
                                setSelectedRecord(record);
                                setViewMode("detail");
                            },
                        })}
                    />
                ) : (
                    <Card className="rounded-lg">
                        {selectedRecord ? (
                            <>
                                <div className="flex items-center justify-between">
                                    <Title level={4} className="mb-4">
                                        {t("salary.table.employeeDetail")}{" "}
                                        <Tag color="blue">
                                            {selectedRecord.thongTinNhanVien.employeeId}
                                        </Tag>
                                    </Title>
                                    {/* <Dropdown menu={{ items }} placement="bottomRight" arrow>
                                    <Button
                                        size="large"
                                        icon={<IconWrapper Icon={Ellipsis} size={24} />}
                                        type="default"
                                    />
                                </Dropdown> */}
                                    <Dropdown
                                        menu={{
                                            items,
                                            onClick: ({ key }) => {
                                                if (key === "daily") {
                                                    const monthStr = month.format("YYYY-MM");
                                                    const empId = selectedRecord.thongTinNhanVien.employeeId;
                                                    navigate(`http://localhost:3000//salary/daily?employeeId=${encodeURIComponent(empId)}&month=${encodeURIComponent(monthStr)}`);
                                                }
                                            },
                                        }}
                                        placement="bottomRight"
                                        arrow
                                    >
                                        <Button
                                            size="large"
                                            icon={<IconWrapper Icon={Ellipsis} size={24} />}
                                            type="default"
                                        />
                                    </Dropdown>
                                </div>

                                <Descriptions bordered column={1} title={t("salary.table.employeeInfo")} size="middle" layout="horizontal">
                                    <Descriptions.Item label={t("contract.contractType")}>
                                        {selectedRecord.thongTinNhanVien.contractType}
                                    </Descriptions.Item>
                                    <Descriptions.Item label={t("contract.basicSalary")}>
                                        {selectedRecord.thongTinNhanVien.basicSalary.toLocaleString("vi-VN")} đ
                                    </Descriptions.Item>
                                    <Descriptions.Item label={t("contract.insuranceSalary")}>
                                        {selectedRecord.thongTinNhanVien.insuranceSalary.toLocaleString("vi-VN")} đ
                                    </Descriptions.Item>
                                </Descriptions>

                                <Descriptions bordered column={2} title={t("salary.table.attendance")} size="middle" style={{ marginTop: 24 }}>
                                    <Descriptions.Item label={t("salary.table.assignedDays")}>
                                        {selectedRecord.chamCong.soCongPhanCong}
                                    </Descriptions.Item>
                                    <Descriptions.Item label={t("salary.table.actualDays")}>
                                        {selectedRecord.chamCong.soCongThucTe}
                                    </Descriptions.Item>
                                    <Descriptions.Item label={t("salary.table.late")}>
                                        {selectedRecord.chamCong.soLanDiMuon}
                                    </Descriptions.Item>
                                    <Descriptions.Item label={t("salary.table.absent")}>
                                        {selectedRecord.chamCong.soLanVang}
                                    </Descriptions.Item>
                                    <Descriptions.Item label={t("salary.table.leftEarly")}>
                                        {selectedRecord.chamCong.soLanVeSom}
                                    </Descriptions.Item>
                                    <Descriptions.Item label="">
                                        <div></div>
                                    </Descriptions.Item>
                                </Descriptions>

                                <Descriptions bordered column={2} title={t("salary.table.salaryDetail")} size="middle" style={{ marginTop: 24 }}>
                                    <Descriptions.Item label={t("salary.table.totalAllowance")}>
                                        {selectedRecord.luong.tongPhuCap.toLocaleString("vi-VN")} đ
                                    </Descriptions.Item>
                                    <Descriptions.Item label={t("salary.table.bonus")}>
                                        <Tag color="orange" style={{ fontSize: 15 }}>
                                            +{selectedRecord.luong.tongThuong.toLocaleString("vi-VN")} đ
                                        </Tag>
                                    </Descriptions.Item>
                                    <Descriptions.Item label={t("salary.table.penalty")}>
                                        <Tag color="red" style={{ fontSize: 15 }}>
                                            -{selectedRecord.luong.tongPhat.toLocaleString("vi-VN")} đ
                                        </Tag>
                                    </Descriptions.Item>
                                    <Descriptions.Item label={t("salary.table.insurance")}>
                                        {selectedRecord.luong.baoHiem.toLocaleString("vi-VN")} đ
                                    </Descriptions.Item>
                                    <Descriptions.Item label={t("salary.table.netSalary")}>
                                        <Tag color="green" style={{ fontSize: 15 }}>
                                            {selectedRecord.luong.luongThucNhan.toLocaleString("vi-VN")} đ
                                        </Tag>
                                    </Descriptions.Item>
                                    <Descriptions.Item label={t("salary.table.otRate")}>
                                        {selectedRecord.luong.heSoOT}
                                    </Descriptions.Item>
                                    <Descriptions.Item label={t("salary.table.otHours")}>
                                        {selectedRecord.luong.soGioOT}
                                    </Descriptions.Item>
                                    <Descriptions.Item label={t("salary.table.otPay")}>
                                        {selectedRecord.luong.luongOT.toLocaleString("vi-VN")} đ
                                    </Descriptions.Item>
                                </Descriptions>

                                <div style={{ marginTop: 24, textAlign: "right" }}>
                                    <Button onClick={() => setViewMode("list")}>{t("common.backToList")}</Button>
                                </div>
                            </>
                        ) : (
                            <p>{t("salary.table.selectHint")}</p>
                        )}
                    </Card>
                )
            }
        </div >
    );
};
