import React, { useEffect } from "react";
import { Box, Card, CardContent, Typography, Stack } from "@mui/material";
import { Row, Col, Table, Tag, Button } from "antd";
import { Users, Building2, Briefcase, ClipboardList, GraduationCap, Award, ShieldAlert, Timer, Download, } from "lucide-react";
import { LineChart, BarChart, PieChart, RadarChart } from "@mui/x-charts";
import dayjs from "dayjs";
import { useDashboardStore } from "src/stores/useDashboardStore";
import { IconWrapper } from "@components/customsIconLucide/IconWrapper";
import { usePDFStore } from "src/stores/report/pdf";
import { useTheme } from "@components/context/ThemeContext";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

const OverviewPage = () => {
    const { dashboard, fetchDashboard } = useDashboardStore();
    const { t, i18n } = useTranslation();
    const { downloadGeneralReport } = usePDFStore();
    const navigate = useNavigate();

    useEffect(() => {
        fetchDashboard(30);
    }, []);

    if (!dashboard) return <Typography>{t("overview.loading")}</Typography>; // không được return trước khi gọi tất cả các hook, bởi vì React dựa vào thứ tự gọi hook để quản lý trạng thái. Nếu ta đặt return ở giữa, thứ tự này sẽ bị phá vỡ. Nó sẽ chạy lần render đầu tiên và thấy 1 hook useDashboardStore, và return do dashboard chưa có -> số hook là 1, lần render thứ 2 nó sẽ chạy lại, lúc này có dashboard rồi, nó sẽ bỏ qua return và chạy tiếp hook bên dưới -> số hook là 2 => 2 lần render số hook khác nhau -> lỗi

    const {
        summary,
        charts,
        employeesByDepartment = [],
        expiringContracts,
        attendanceToday,
        leaveStats,
        disciplineStats,
        courseStats,
        salaryStats,
        performanceStats,
        newContractsList = [],
        noContractList = [],
    } = dashboard;

    // ===================== SUMMARY CARDS =====================
    const summaryItems = [
        {
            title: t("overview.totalEmployees"),
            value: summary.totalEmployees,
            diff: t("overview.diffEmployees"),
            icon: <Users size={32} color="#1677ff" />,
            bg: "#e6f4ff",
            link: "/employee",
        },
        {
            title: t("overview.departments"),
            value: summary.totalDepartments,
            diff: t("overview.diffDepartments"),
            icon: <Building2 size={32} color="#13c2c2" />,
            bg: "#e6fffb",
            link: "/department",
        },
        {
            title: t("overview.working"),
            value: summary.workingCount,
            diff: t("overview.diffWorking"),
            icon: <Briefcase size={32} color="#52c41a" />,
            bg: "#f6ffed",
            link: "/employee",
        },
        {
            title: t("overview.contractsExpiring"),
            value: summary.contractsExpiring,
            diff: t("overview.diffExpiring"),
            icon: <ClipboardList size={32} color="#faad14" />,
            bg: "#fff7e6",
            link: "/contract/expiring",
        },
    ];

    const pieColors = [
        "#1677ff",
        "#fa8c16",
        "#ff4d4f",
        "#13c2c2",
        "#52c41a",
        "#722ed1",
        "#eb2f96",
        "#ffc400",
    ];

    const theme = useTheme();

    return (
        <Box sx={{ minHeight: "100vh" }}>
            {/* ======================= HEADER ======================= */}
            <div className="flex justify-between">
                <Typography variant="h5" sx={{ mb: 2, fontWeight: 700 }} className="text-[var(--text-color)]">
                    {t("overview.title")}
                </Typography>

                <Button
                    color={theme.theme === "dark" ? "primary" : "default"}
                    variant={theme.theme === "dark" ? "solid" : "outlined"}
                    size="large"
                    icon={<IconWrapper Icon={Download} />}
                    onClick={(e) => {
                        e.stopPropagation();
                        downloadGeneralReport(dayjs().format("MM"), dayjs().format("YYYY")); // dayjs().month() trả về tháng từ 0-11 -> number, ở đây nhận string nên phải format
                    }}
                >
                    {t("overview.exportPdf")}
                </Button>
            </div>

            {/* ======================= SUMMARY ======================= */}
            <Row gutter={[16, 16]}>
                {summaryItems.map((item, index) => (
                    <Col xs={24} sm={12} md={6} key={index}>
                        <Card
                            sx={{
                                borderRadius: 3,
                                padding: 1.5,
                                transition: "0.2s",
                                boxShadow: "rgba(0, 0, 0, 0.05) 0px 6px 24px 0px, rgba(0, 0, 0, 0.08) 0px 0px 0px 1px",
                                "&:hover": {
                                    boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px",
                                    transform: "translateY(-2px)",
                                },
                                cursor: "pointer",
                            }}
                            onClick={() => item.link && navigate(item.link)}
                        >
                            <Stack direction="row" spacing={2} alignItems="center">
                                <Box
                                    sx={{
                                        width: 56,
                                        height: 56,
                                        borderRadius: "50%",
                                        background: item.bg,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                    }}
                                >
                                    {item.icon}
                                </Box>
                                <Box>
                                    <Typography sx={{ fontSize: 14, color: "text.secondary" }}>
                                        {item.title}
                                    </Typography>
                                    <Typography sx={{ fontSize: 28, fontWeight: 700 }}>
                                        {item.value}
                                    </Typography>
                                    <Typography sx={{ fontSize: 13, color: "#8c8c8c" }}>
                                        {item.diff}
                                    </Typography>
                                </Box>
                            </Stack>
                        </Card>
                    </Col>
                ))}
            </Row>

            {/* ======================= CHARTS ======================= */}
            <Row gutter={[16, 16]} style={{ marginTop: 20 }}>
                <Col xs={24} md={14}>
                    <Card sx={{
                        borderRadius: 3,
                        boxShadow: "rgba(0, 0, 0, 0.05) 0px 6px 24px 0px, rgba(0, 0, 0, 0.08) 0px 0px 0px 1px",
                        "&:hover": { boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px" },
                    }}>
                        <CardContent>
                            <Typography sx={{ fontWeight: 600, mb: 1 }}>
                                {t("overview.hiresQuits")}
                            </Typography>

                            <LineChart
                                height={280}
                                xAxis={[{ data: charts.hiresQuits.labels, scaleType: "point" }]}
                                series={[
                                    { data: charts.hiresQuits.hires, label: t("overview.hires"), color: "#1677ff" },
                                    { data: charts.hiresQuits.quits, label: t("overview.quits"), color: "#fa541c" },
                                ]}
                            />

                            <RadarChart
                                height={300}
                                series={[
                                    {
                                        label: t("overview.performance"),
                                        data: [
                                            performanceStats.attendanceThisMonth.onTimeRate,
                                            performanceStats.attendanceThisMonth.lateTimeRate,
                                            performanceStats.attendanceThisMonth.absentRate,
                                            performanceStats.trainingAllTime.averageScore,
                                        ],
                                    },
                                ]}
                                radar={{
                                    max: 100,
                                    metrics: [t("overview.onTime"), t("overview.late"), t("overview.absent"), t("overview.avgScore")],
                                }}
                            />
                        </CardContent>
                    </Card>
                </Col>

                <Col xs={24} md={10}>
                    <Card sx={{
                        borderRadius: 3,
                        boxShadow: "rgba(0, 0, 0, 0.05) 0px 6px 24px 0px, rgba(0, 0, 0, 0.08) 0px 0px 0px 1px",
                        "&:hover": { boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px" },
                    }}>
                        <CardContent>
                            <Typography sx={{ fontWeight: 600, mb: 1 }}>
                                {t("overview.byDepartment")}
                            </Typography>

                            <BarChart
                                height={280}
                                xAxis={[
                                    {
                                        data: employeesByDepartment.map((d) => d.departmentName),
                                    },
                                ]}
                                series={[
                                    {
                                        data: employeesByDepartment.map((d) => d.count),
                                        color: "#1677ff",
                                    },
                                ]}
                            />

                            <PieChart
                                height={240}
                                series={[
                                    {
                                        data: employeesByDepartment.map((d, idx) => ({
                                            id: idx,
                                            value: d.count,
                                            label: d.departmentName,
                                            color: pieColors[idx % pieColors.length],
                                        })),
                                    },
                                ]}
                            />
                        </CardContent>
                    </Card>
                </Col>
            </Row>

            {/* ======================= ATTENDANCE & CONTRACTS ======================= */}
            <Row gutter={[16, 16]} style={{ marginTop: 20 }}>
                <Col xs={24} md={14}>
                    <Card sx={{
                        borderRadius: 3,
                        boxShadow: "rgba(0, 0, 0, 0.05) 0px 6px 24px 0px, rgba(0, 0, 0, 0.08) 0px 0px 0px 1px",
                        "&:hover": { boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px" },
                    }}>
                        <CardContent>
                            <Typography sx={{ fontWeight: 600, mb: 1 }}>
                                {t("overview.attendanceToday", { date: dayjs().format("DD/MM/YYYY") })}
                            </Typography>

                            <Table
                                size="small"
                                dataSource={[
                                    {
                                        name: t("overview.present"),
                                        value: attendanceToday.checkedIn,
                                        tag: <Tag color="green">{t("overview.presentTag")}</Tag>,
                                    },
                                    {
                                        name: t("overview.late"),
                                        value: attendanceToday.late,
                                        tag: <Tag color="orange">{t("overview.late")}</Tag>,
                                    },
                                    {
                                        name: t("overview.absent"),
                                        value: attendanceToday.absent,
                                        tag: <Tag color="red">{t("overview.absent")}</Tag>,
                                    },
                                ]}
                                columns={[
                                    { title: t("common.status"), dataIndex: "name" },
                                    { title: t("overview.quantity"), dataIndex: "value" },
                                    { title: t("common.note"), dataIndex: "tag" },
                                ]}
                                pagination={false}
                            />
                        </CardContent>
                    </Card>
                </Col>

                <Col xs={24} md={10}>
                    <Card sx={{
                        borderRadius: 3,
                        boxShadow: "rgba(0, 0, 0, 0.05) 0px 6px 24px 0px, rgba(0, 0, 0, 0.08) 0px 0px 0px 1px",
                        "&:hover": { boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px" },
                    }}>
                        <CardContent>
                            <Typography sx={{ fontWeight: 600, mb: 1 }}>
                                {t("overview.expiringIn30")}
                            </Typography>

                            <Table
                                size="small"
                                dataSource={expiringContracts.items.map((item) => ({
                                    key: item.id,
                                    name: item.employeeName,
                                    number: item.contractNumber,
                                    end: item.endDate,
                                    status: <Tag color="red">{t("overview.expiringTag")}</Tag>,
                                }))}
                                columns={[
                                    { title: t("overview.employee"), dataIndex: "name" },
                                    { title: t("overview.contractNo"), dataIndex: "number" },
                                    { title: t("overview.end"), dataIndex: "end" },
                                    { title: t("common.status"), dataIndex: "status" },
                                ]}
                                pagination={false}
                            />
                        </CardContent>
                    </Card>
                </Col>
            </Row>

            <Row gutter={[16, 16]} style={{ marginTop: 20 }}>
                {/* Hợp đồng mới tạo gần đây */}
                <Col xs={24} md={14}>
                    <Card
                        sx={{
                            borderRadius: 3,
                            boxShadow:
                                "rgba(0, 0, 0, 0.05) 0px 6px 24px 0px, rgba(0, 0, 0, 0.08) 0px 0px 0px 1px",
                            "&:hover": { boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px" },
                        }}
                    >
                        <CardContent>
                            <Typography sx={{ fontWeight: 600, mb: 1 }}>
                                {t("overview.newContracts")}
                            </Typography>

                            <Table
                                size="small"
                                dataSource={newContractsList.map((item) => ({
                                    key: item.id,
                                    name: item.employeeName,
                                    number: item.contractNumber,
                                    startDate: dayjs(item.startDate).format("DD/MM/YYYY"),
                                    status: (
                                        <Tag color="green">
                                            {item.status === "active" ? t("overview.activeStatus") : item.status}
                                        </Tag>
                                    ),
                                }))}
                                columns={[
                                    { title: t("overview.employee"), dataIndex: "name" },
                                    { title: t("overview.contractNo"), dataIndex: "number" },
                                    { title: t("overview.start"), dataIndex: "startDate" },
                                    { title: t("common.status"), dataIndex: "status" },
                                ]}
                                pagination={false}
                            // scroll={{ y: 200 }}
                            />
                        </CardContent>
                    </Card>
                </Col>

                {/* Nhân viên chưa có hợp đồng */}
                <Col xs={24} md={10}>
                    <Card
                        sx={{
                            borderRadius: 3,
                            boxShadow:
                                "rgba(0, 0, 0, 0.05) 0px 6px 24px 0px, rgba(0, 0, 0, 0.08) 0px 0px 0px 1px",
                            "&:hover": { boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px" },
                        }}
                    >
                        <CardContent>
                            <Typography sx={{ fontWeight: 600, mb: 1 }}>
                                {t("overview.noContract")}
                            </Typography>

                            <Table
                                size="small"
                                dataSource={noContractList.map((item) => ({
                                    key: item.id,
                                    code: item.employeeCode,
                                    name: item.fullName,
                                    joinDate: dayjs(item.joinDate).format("DD/MM/YYYY"),
                                    department: item.departmentName,
                                }))}
                                columns={[
                                    { title: t("overview.employeeCode"), dataIndex: "code" },
                                    { title: t("overview.employee"), dataIndex: "name" },
                                    { title: t("overview.joinDate"), dataIndex: "joinDate" },
                                    { title: t("overview.department"), dataIndex: "department" },
                                ]}
                                pagination={false}
                            // scroll={{ y: 300 }}
                            />
                        </CardContent>
                    </Card>
                </Col>
            </Row>

            {/* ======================= EXTRA STATS ======================= */}
            <Typography variant="h5" sx={{ mt: 2, mb: 2, fontWeight: 700 }} className="text-[var(--text-color)]">
                {t("overview.monthStats")}
            </Typography>
            <Row gutter={[16, 16]} style={{ marginTop: 20 }}>
                {[
                    { label: t("overview.leave"), value: leaveStats.approvedThisMonth, color: "#1677ff", link: "/request" },
                    { label: t("overview.discipline"), value: disciplineStats.penaltiesThisMonth, color: "#ff4d4f", link: "/reward-penalty/list" },
                    { label: t("overview.courses"), value: courseStats.total, color: "#52c41a", link: "/course" },
                    { label: t("overview.payable"), value: salaryStats.totalNet.toLocaleString(i18n.language === "en" ? "en-US" : "vi-VN"), color: "#722ed1", link: "/salary/table" },
                ].map((item, i) => (
                    <Col xs={24} sm={12} md={6} key={i}>
                        <Card sx={{
                            transition: "0.2s",
                            borderRadius: 3,
                            boxShadow: "rgba(0, 0, 0, 0.05) 0px 6px 24px 0px, rgba(0, 0, 0, 0.08) 0px 0px 0px 1px",
                            "&:hover": {
                                boxShadow: "rgba(99, 99, 99, 0.2) 0px 2px 8px 0px",
                                transform: "translateY(-2px)",
                            },
                            cursor: "pointer",
                        }}
                            onClick={() => item.link && navigate(item.link)}
                        >
                            <CardContent>
                                <Typography sx={{ fontSize: 14, fontWeight: 600, color: item.color }}>
                                    {item.label}
                                </Typography>
                                <Typography sx={{ fontSize: 24, fontWeight: 700 }}>
                                    {item.value}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Col>
                ))}
            </Row>
        </Box>
    );
};

export default OverviewPage;
