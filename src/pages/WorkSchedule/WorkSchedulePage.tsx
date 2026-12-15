import { useTranslation } from "react-i18next";
import React, { useEffect, useMemo, useState } from "react";
import {
    Button, Checkbox, DatePicker, Dropdown, Form, Input, Modal, Pagination, Select, Space, Tag, Tooltip, Typography, notification, Popconfirm, MenuProps,
} from "antd";
import dayjs, { Dayjs } from "dayjs";
import { useSearchParams, useOutletContext, useNavigate } from "react-router-dom";

import { HeaderOutletContextType } from "src/types/layout/HeaderOutletContextType";
import { useWorkScheduleStore } from "src/stores/work_schedule/useWorkScheduleStore";
import { useEmployeeStore } from "src/stores/useEmployeeStore";
import { useDepartmentStore } from "src/stores/useDepartmentStore";
import { useShiftTemplateStore } from "src/stores/shift/useShiftTemplateStore";

import {
    WorkSchedule,
    WorkScheduleBulkCreatePayload,
    WorkScheduleBulkDeletePayload,
    WorkSchedulePayload,
} from "src/types/work/WorkSchedule";
import { ShiftTemplate } from "src/types/shift/ShiftTemplate";
import { IconWrapper } from "@components/customsIconLucide/IconWrapper";
import { ChevronLeft, ChevronRight, Calendar, Trash } from "lucide-react";
import { useOvertimeStore } from "src/stores/useOvertimeStore";
import { Overtime } from "src/types/overtime/Overtime";
import { useRequestStore } from "src/stores/useRequestStore";


const { RangePicker } = DatePicker;

// ===== type riêng cho FORM đơn lẻ =====
interface WorkScheduleFormValues {
    employeeId: string;
    date: Dayjs;
    shiftTemplateId: string;
    note?: string;
}

// ===== type form bulk =====
interface BulkCreateFormValues {
    departmentId?: string;
    employeeIds?: string[];
    range?: [Dayjs, Dayjs];
    daysOfWeek?: number[];
    shiftTemplateId?: string;
    note?: string;
    overwrite?: boolean;
}

interface BulkDeleteFormValues {
    departmentId?: string;
    employeeIds?: string[];
    range?: [Dayjs, Dayjs];
}

const BACKEND_PAGE_SIZE = 1000; // load đủ lịch tuần
const EMP_PAGE_SIZE = 12;       // số nhân viên mỗi trang
// Nhãn thứ trong tuần lấy từ bản dịch: workSchedule.weekdays

export const WorkSchedulePage = () => {
    const { t } = useTranslation();
    // ======= store =======
    const {
        schedules,
        meta,
        fetchSchedules,
        addSchedule,
        updateSchedule,
        deleteSchedule,
        bulkCreateSchedules,
        bulkDeleteSchedules,
        isModalOpen,
        setModalOpen,
    } = useWorkScheduleStore();

    const { employees = [], fetchEmployees, meta: employeeMeta } = useEmployeeStore();
    const { departments = [], fetchDepartment, meta: departmentMeta } = useDepartmentStore();
    const { templates = [], fetchTemplates, meta: templateMeta } = useShiftTemplateStore();
    const { overtimes = [], fetchOvertime, meta: overtimeMeta } = useOvertimeStore();
    const { requests, fetchRequests } = useRequestStore();
    const navigate = useNavigate();

    const [searchParams, setSearchParams] = useSearchParams();

    const initialWeekFromUrl = searchParams.get("week");
    // ngày đại diện tuần hiện tại
    const [currentDate, setCurrentDate] = useState<Dayjs>(
        initialWeekFromUrl ? dayjs(initialWeekFromUrl) : dayjs()
    );

    // filter
    const [departmentId, setDepartmentId] = useState<string | undefined>(
        searchParams.get("departmentId") || undefined
    );
    const [employeeId, setEmployeeId] = useState<string | undefined>(
        searchParams.get("employeeId") || undefined
    );
    const [shiftTemplateId, setShiftTemplateId] = useState<string | undefined>(
        searchParams.get("shiftTemplateId") || undefined
    );

    // phân trang nhân viên (trong grid)
    const [employeePage, setEmployeePage] = useState(1);

    // modal đơn lẻ
    const [form] = Form.useForm<WorkScheduleFormValues>();
    const [editingRecord, setEditingRecord] = useState<WorkSchedule | null>(null);
    const [selectedCell, setSelectedCell] = useState<{
        employeeId: string;
        date: string;
    } | null>(null);

    // modal bulk create
    const [bulkCreateOpen, setBulkCreateOpen] = useState(false);
    const [bulkCreateForm] = Form.useForm<BulkCreateFormValues>();

    // modal bulk delete
    const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
    const [bulkDeleteForm] = Form.useForm<BulkDeleteFormValues>();

    // ======= load dữ liệu phụ =======
    useEffect(() => {
        fetchEmployees?.(1, employeeMeta?.total || 10000);
        fetchDepartment?.();
        fetchTemplates?.(1, templateMeta?.total || 10000);
        fetchOvertime?.(1, overtimeMeta?.total || 10000);
    }, []);

    // reset trang nhân viên khi đổi filter
    useEffect(() => {
        setEmployeePage(1);
    }, [departmentId, employeeId]);

    // map shiftTemplateId -> code (HC, CA2,...)
    const shiftCodeMap = useMemo(() => {
        const map: Record<string, string> = {};
        (templates || []).forEach((t: ShiftTemplate) => {
            map[t.id] = t.code;
        });
        return map;
    }, [templates]);

    // ======= tuần hiện tại & list ngày =======
    const weekStart = useMemo(
        () => currentDate.startOf("week"),
        [currentDate]
    );
    const weekEnd = useMemo(
        () => weekStart.add(6, "day"),
        [weekStart]
    );

    const dateList: string[] = useMemo(() => {
        const arr: string[] = [];
        for (let i = 0; i < 7; i++) {
            arr.push(weekStart.add(i, "day").format("YYYY-MM-DD"));
        }
        return arr;
    }, [weekStart]);

    // ======= fetch lịch làm việc theo filters (theo tuần) =======
    useEffect(() => {
        const from = weekStart.format("YYYY-MM-DD");
        const to = weekEnd.format("YYYY-MM-DD");

        fetchSchedules(1, BACKEND_PAGE_SIZE, {
            departmentId,
            employeeId,
            shiftTemplateId,
            from,
            to,
        });

        setSearchParams({
            week: weekStart.format("YYYY-MM-DD"),
            departmentId: departmentId || "",
            employeeId: employeeId || "",
            shiftTemplateId: shiftTemplateId || "",
        });
    }, [weekStart, weekEnd, departmentId, employeeId, shiftTemplateId]);

    // nếu như thêm OT mới được duyệt thì nó sẽ fetch lại lịch
    useEffect(() => {
        const from = weekStart.format("YYYY-MM-DD");
        const to = weekEnd.format("YYYY-MM-DD");

        // Nếu chưa có API filter thì vẫn gọi fetchOvertime(1, 10000)
        fetchOvertime(1, 10000);
    }, [weekStart, weekEnd, departmentId, employeeId]);

    useEffect(() => {
        fetchRequests(1, 10000, "approved");
    }, [weekStart, weekEnd]);

    const leavesInWeek = useMemo(() => {
        const from = weekStart.startOf("day");
        const to = weekEnd.endOf("day");

        return (requests || []).filter((r: any) => {
            if (r.category !== "leave") return false;
            if (r.status !== "approved") return false;

            // giao nhau với tuần hiện tại
            const leaveStart = dayjs(r.fromDate);
            const leaveEnd = dayjs(r.toDate);

            if (leaveEnd.isBefore(from) || leaveStart.isAfter(to)) return false;

            // filter theo employee/department nếu cần
            if (employeeId && r.employeeId !== employeeId) return false;
            if (departmentId && r.departmentId !== departmentId) return false;

            return true;
        });
    }, [requests, weekStart, weekEnd, employeeId, departmentId]);

    const leaveMap = useMemo(() => {
        const map: Record<string, any[]> = {};

        leavesInWeek.forEach((r: any) => {
            const start = dayjs(r.fromDate);
            const end = dayjs(r.toDate);

            // trải từng ngày trong khoảng nghỉ
            for (let d = start; d.isSame(end) || d.isBefore(end); d = d.add(1, "day")) {
                const dateStr = d.format("YYYY-MM-DD");
                const key = `${r.employeeId}_${dateStr}`;
                if (!map[key]) map[key] = [];
                map[key].push(r);
            }
        });

        return map;
    }, [leavesInWeek]);

    const handleDateChange = (value: Dayjs | null) => {
        if (value) setCurrentDate(value);
    };

    const handlePrevWeek = () => setCurrentDate((prev) => prev.add(-7, "day"));
    const handleNextWeek = () => setCurrentDate((prev) => prev.add(7, "day"));

    // ======= Header content =======
    const { setHeaderContent } = useOutletContext<HeaderOutletContextType>();
    useEffect(() => {
        setHeaderContent(
            <div className="flex items-center gap-4">
                <IconWrapper Icon={Calendar} />
                <span className="text-lg font-semibold text-[var(--text-color)]">
                    {t("workSchedule.header", { from: weekStart.format("DD/MM"), to: weekEnd.format("DD/MM/YYYY") })}{" "}
                    
                    <b>{meta?.total || 0}</b>
                </span>
            </div>
        );
        return () => setHeaderContent(null);
    }, [meta?.total, weekStart, weekEnd, t]);

    // ======= build dữ liệu grid =======

    // danh sách nhân viên theo phòng ban
    const employeesFiltered = useMemo(() => {
        let list = employees;
        if (departmentId) {
            list = list.filter((e: any) => e.departmentId === departmentId);
        }
        return list;
    }, [employees, departmentId]);

    // phân trang nhân viên trong grid
    const pagedEmployees = useMemo(() => {
        const start = (employeePage - 1) * EMP_PAGE_SIZE;
        return employeesFiltered.slice(start, start + EMP_PAGE_SIZE);
    }, [employeesFiltered, employeePage]);

    // map nhanh (employeeId + date) -> schedule
    const scheduleMap = useMemo(() => {
        const map: Record<string, WorkSchedule> = {};
        (schedules || []).forEach((s) => {
            const key = `${s.employeeId}_${s.date}`;
            map[key] = s;
        });
        return map;
    }, [schedules]);

    const overtimesInWeek = useMemo(() => {
        const from = weekStart.startOf("day");
        const to = weekEnd.endOf("day");

        return (overtimes || []).filter((ot) => {
            const d = dayjs(ot.date);

            // lọc theo tuần
            if (d.isBefore(from) || d.isAfter(to)) return false;

            // lọc theo employeeId nếu đang chọn 1 người
            if (employeeId && ot.employeeId !== employeeId) return false;

            // lọc theo department nếu đang chọn phòng ban
            if (departmentId && ot.departmentId !== departmentId) return false;

            return true;
        });
    }, [overtimes, weekStart, weekEnd, employeeId, departmentId]);

    const overtimeMap = useMemo(() => {
        const map: Record<string, Overtime[]> = {};
        overtimesInWeek.forEach((ot) => {
            const dateStr = dayjs(ot.date).format("YYYY-MM-DD");
            const key = `${ot.employeeId}_${dateStr}`;
            if (!map[key]) map[key] = [];
            map[key].push(ot);
        });
        return map;
    }, [overtimesInWeek]);

    const handleCellClick = (empId: string, date: string) => {
        const existing = scheduleMap[`${empId}_${date}`];

        if (existing) {
            // edit
            setEditingRecord(existing);
            setSelectedCell(null);
            form.setFieldsValue({
                employeeId: existing.employeeId,
                date: dayjs(existing.date),
                shiftTemplateId: existing.shiftTemplateId,
                note: existing.note,
            });
        } else {
            // create
            setEditingRecord(null);
            setSelectedCell({ employeeId: empId, date });
            form.setFieldsValue({
                employeeId: empId,
                date: dayjs(date),
                shiftTemplateId: undefined as any,
                note: "",
            });
        }

        setModalOpen(true);
    };

    // ======= Modal đơn lẻ OK (add/update) =======
    const handleModalOk = async () => {
        try {
            const values = await form.validateFields();

            const payload: WorkSchedulePayload = {
                employeeId: values.employeeId,
                date: values.date.format("YYYY-MM-DD"),
                shiftTemplateId: values.shiftTemplateId,
                note: values.note,
            };

            if (editingRecord) {
                await updateSchedule(editingRecord.id, payload);
                notification.success({ message: t("workSchedule.updateSuccess") });
            } else {
                await addSchedule(payload);
                notification.success({ message: t("workSchedule.createSuccess") });
            }

            const from = weekStart.format("YYYY-MM-DD");
            const to = weekEnd.format("YYYY-MM-DD");
            await fetchSchedules(1, BACKEND_PAGE_SIZE, {
                departmentId,
                employeeId,
                shiftTemplateId,
                from,
                to,
            });

            setModalOpen(false);
            setEditingRecord(null);
            setSelectedCell(null);
        } catch {
            notification.error({ message: t("workSchedule.saveFailed") });
        }
    };

    const handleDelete = async () => {
        if (!editingRecord) return;
        try {
            await deleteSchedule(editingRecord.id);
            notification.success({ message: t("workSchedule.deleteSuccess") });

            const from = weekStart.format("YYYY-MM-DD");
            const to = weekEnd.format("YYYY-MM-DD");
            await fetchSchedules(1, BACKEND_PAGE_SIZE, {
                departmentId,
                employeeId,
                shiftTemplateId,
                from,
                to,
            });

            setModalOpen(false);
            setEditingRecord(null);
        } catch {
            notification.error({ message: t("workSchedule.deleteFailed") });
        }
    };

    // ======= Dropdown “Thao tác hàng loạt” =======
    const bulkMenuItems: MenuProps["items"] = [
        {
            key: "bulkCreate",
            label: t("workSchedule.bulkCreate"),
        },
        {
            type: "divider",
        },
        {
            key: "bulkDelete",
            label: t("workSchedule.bulkDelete"),
        },
    ];

    const handleBulkMenuClick: MenuProps["onClick"] = ({ key }) => {
        if (key === "bulkCreate") {
            // default range = tuần hiện tại
            bulkCreateForm.setFieldsValue({
                range: [weekStart, weekEnd],
                overwrite: true,
            } as any);
            setBulkCreateOpen(true);
        }
        if (key === "bulkDelete") {
            bulkDeleteForm.setFieldsValue({
                range: [weekStart, weekEnd],
            } as any);
            setBulkDeleteOpen(true);
        }
    };

    // ======= Bulk CREATE OK =======
    const handleBulkCreateOk = async () => {
        try {
            const values = await bulkCreateForm.validateFields();

            const range = values.range!;
            const payload: WorkScheduleBulkCreatePayload = {
                employeeIds:
                    values.employeeIds && values.employeeIds.length > 0
                        ? values.employeeIds
                        : undefined,
                departmentId: values.departmentId || undefined,
                fromDate: range[0].format("YYYY-MM-DD"),
                toDate: range[1].format("YYYY-MM-DD"),
                daysOfWeek:
                    values.daysOfWeek && values.daysOfWeek.length > 0
                        ? values.daysOfWeek
                        : undefined,
                shiftTemplateId: values.shiftTemplateId!,
                note: values.note,
                overwrite:
                    values.overwrite !== undefined ? values.overwrite : true,
            };

            await bulkCreateSchedules(payload);
            notification.success({
                message: t("workSchedule.bulkCreateSuccess"),
            });

            const from = weekStart.format("YYYY-MM-DD");
            const to = weekEnd.format("YYYY-MM-DD");
            await fetchSchedules(1, BACKEND_PAGE_SIZE, {
                departmentId,
                employeeId,
                shiftTemplateId,
                from,
                to,
            });

            setBulkCreateOpen(false);
            bulkCreateForm.resetFields();
        } catch (err) {
            // validate lỗi thì Form đã báo, chỉ catch error API
            if (err instanceof Error) {
                notification.error({
                    message: t("workSchedule.bulkCreateFailed"),
                    description: err.message,
                });
            } else {
                notification.error({ message: t("workSchedule.bulkCreateFailed") });
            }
        }
    };

    // ======= Bulk DELETE OK =======
    const handleBulkDeleteOk = async () => {
        try {
            const values = await bulkDeleteForm.validateFields();
            const range = values.range!;

            // Kiểm tra nếu bỏ trống cả phòng ban và nhân viên thì mình thông báo lên cho người ta thấy
            const noDepartment = !values.departmentId;
            const noEmployees =
                !values.employeeIds || values.employeeIds.length === 0;

            if (noDepartment && noEmployees) {
                notification.info({
                    message: t("workSchedule.nothingToDelete"),
                    description:
                        t("workSchedule.selectBeforeDelete"),
                });

                // đóng modal + reset form
                setBulkDeleteOpen(false);
                bulkDeleteForm.resetFields();
                return; // dừng luôn, không call API
            }

            const payload: WorkScheduleBulkDeletePayload = {
                employeeIds:
                    values.employeeIds && values.employeeIds.length > 0
                        ? values.employeeIds
                        : undefined,
                departmentId: values.departmentId || undefined,
                fromDate: range[0].format("YYYY-MM-DD"),
                toDate: range[1].format("YYYY-MM-DD"),
            };

            await bulkDeleteSchedules(payload);
            notification.success({
                message: t("workSchedule.bulkDeleteSuccess"),
            });

            const from = weekStart.format("YYYY-MM-DD");
            const to = weekEnd.format("YYYY-MM-DD");
            await fetchSchedules(1, BACKEND_PAGE_SIZE, {
                departmentId,
                employeeId,
                shiftTemplateId,
                from,
                to,
            });

            setBulkDeleteOpen(false);
            bulkDeleteForm.resetFields();
        } catch (err) {
            if (err instanceof Error) {
                notification.error({
                    message: t("workSchedule.bulkDeleteFailed"),
                    description: err.message,
                });
            } else {
                notification.error({ message: t("workSchedule.bulkDeleteFailed") });
            }
        }
    };

    return (
        <div style={{ background: "var(--surface)", padding: 16, borderRadius: 8 }}>
            {/* Toolbar filter */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <Space wrap>
                    <Button
                        icon={<IconWrapper Icon={ChevronLeft} />}
                        onClick={handlePrevWeek}
                    />
                    <DatePicker
                        value={currentDate}
                        onChange={handleDateChange}
                        format="DD/MM/YYYY"
                    />
                    <Button
                        icon={<IconWrapper Icon={ChevronRight} />}
                        onClick={handleNextWeek}
                    />
                </Space>

                <Space wrap>
                    <Select
                        allowClear
                        placeholder={t("employee.departmentShort")}
                        style={{ minWidth: 220 }}
                        value={departmentId}
                        onChange={(v) => setDepartmentId(v)}
                        options={departments.map((d: any) => ({
                            label: d.name,
                            value: d.id,
                        }))}
                    />

                    <Select
                        allowClear
                        placeholder={t("salary.table.employee")}
                        style={{ minWidth: 200 }}
                        value={employeeId}
                        onChange={(v) => setEmployeeId(v)}
                        options={employeesFiltered.map((e: any) => ({
                            label: e.fullName || e.name,
                            value: e.id,
                        }))}
                        showSearch
                        optionFilterProp="label"
                    />

                    <Select
                        allowClear
                        placeholder={t("workSchedule.shift")}
                        style={{ minWidth: 160 }}
                        value={shiftTemplateId}
                        onChange={(v) => setShiftTemplateId(v)}
                        options={templates.map((t: ShiftTemplate) => ({
                            label: `${t.code} – ${t.name}`,
                            value: t.id,
                        }))}
                        showSearch
                        optionFilterProp="label"
                    />

                    {/* Dropdown thao tác bulk */}
                    <Dropdown
                        menu={{ items: bulkMenuItems, onClick: handleBulkMenuClick }}
                        placement="bottomRight"
                    >
                        <Button type="primary" size="large">{t("workSchedule.bulkActions")}</Button>
                    </Dropdown>
                </Space>
            </div>

            {/* Grid calendar: cột = ngày trong tuần, hàng = nhân viên */}
            <div
                style={{
                    overflow: "auto",
                    border: "1px solid var(--border-default)",
                    borderRadius: 8,
                }}
            >
                {/* header row */}
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: `260px repeat(${dateList.length}, 1fr)`,
                        borderBottom: "1px solid var(--border-default)",
                        background: "var(--surface-muted)",
                        position: "sticky",
                        top: 0,
                        zIndex: 1,
                    }}
                >
                    <div
                        style={{
                            padding: "8px 12px",
                            borderRight: "1px solid var(--border-default)",
                            fontWeight: 600,
                        }}
                    >
                        {t("workSchedule.employeeDay")}
                    </div>
                    {dateList.map((dateStr) => {
                        const d = dayjs(dateStr);
                        const isWeekend = d.day() === 0 || d.day() === 6;
                        return (
                            <div
                                key={dateStr}
                                style={{
                                    padding: "8px 4px",
                                    textAlign: "center",
                                    borderRight: "1px solid var(--border-default)",
                                    color: isWeekend ? "#cf1322" : undefined,
                                    fontSize: 12,
                                    minWidth: 90,
                                }}
                            >
                                <div style={{ fontWeight: 600 }}>{(t("workSchedule.weekdays", { returnObjects: true }) as string[])[d.day()]}</div>
                                <div>{d.format("DD/MM")}</div>
                            </div>
                        );
                    })}
                </div>

                {/* body rows */}
                {pagedEmployees.map((emp: any) => (
                    <div
                        key={emp.id}
                        style={{
                            display: "grid",
                            gridTemplateColumns: `260px repeat(${dateList.length}, 1fr)`,
                            borderBottom: "1px solid var(--border-default)",
                        }}
                    >
                        {/* cột nhân viên */}
                        <div
                            style={{
                                padding: "8px 12px",
                                borderRight: "1px solid var(--border-default)",
                                background: "var(--surface-muted)",
                            }}
                        >
                            <div style={{ fontWeight: 600 }}>{emp.fullName || emp.name}</div>
                            <div style={{ fontSize: 11, color: "#999" }}>
                                ID: {emp.code || emp.shortCode || emp.id?.slice(0, 6)}
                            </div>
                        </div>

                        {/* các ngày */}
                        {dateList.map((dateStr) => {
                            const key = `${emp.id}_${dateStr}`;

                            const leaveRequests = leaveMap[key] || [];
                            const hasLeave = leaveRequests.length > 0;

                            // chỉ lấy schedule/ot khi KHÔNG leave
                            const schedule = hasLeave ? undefined : scheduleMap[key];
                            const ots = hasLeave ? [] : (overtimeMap[key] || []);

                            const shiftLabel = schedule
                                ? shiftCodeMap[schedule.shiftTemplateId] || schedule.shiftName
                                : "";

                            const hasOT = ots.length > 0;
                            const totalOtHours = ots.reduce((sum, x) => sum + (Number(x.hours) || 0), 0);

                            const isToday = dateStr === dayjs().format("YYYY-MM-DD");

                            return (
                                <div
                                    key={dateStr}
                                    style={{
                                        borderRight: "1px solid var(--border-default)",
                                        padding: 4,
                                        // height: 44,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        background: isToday ? "var(--surface-today)" : "var(--surface)",
                                        cursor: "pointer",
                                    }}
                                    // onClick={() => handleCellClick(emp.id, dateStr)}
                                    onClick={() => {
                                        if (hasLeave) return;
                                        handleCellClick(emp.id, dateStr);
                                    }}
                                >
                                    {hasLeave ? (
                                        <Tooltip title={t("workSchedule.viewRequests")}>
                                            <Tag color="red" className="!m-0" onClick={() => navigate('/request')}>LEAVE</Tag>
                                        </Tooltip>
                                    ) : (schedule || hasOT) ? (
                                        <Tooltip
                                            title={
                                                <>
                                                    {schedule && (
                                                        <>
                                                            <div>{schedule.shiftName}</div>
                                                            <div>
                                                                {schedule.shiftStartTime} - {schedule.shiftEndTime}
                                                            </div>
                                                            {schedule.note && <div>{t("workSchedule.notePrefix", { note: schedule.note })}</div>}
                                                            <div style={{ marginTop: 6 }} />
                                                        </>
                                                    )}

                                                    {hasOT && (
                                                        <>
                                                            <div style={{ fontWeight: 600 }}>OT</div>
                                                            {ots.map((ot) => (
                                                                <div key={ot.id}>
                                                                    +{ot.hours}h — {ot.reason}
                                                                </div>
                                                            ))}
                                                        </>
                                                    )}
                                                </>
                                            }
                                        >
                                            <div className="flex flex-col items-center gap-1">
                                                {schedule && (
                                                    <Tag color="blue" style={{ padding: "0 10px" }} className="!m-0">
                                                        {shiftLabel}
                                                    </Tag>
                                                )}

                                                {hasOT && (
                                                    <Tag color="orange" style={{ padding: "0 10px" }} className="!m-0">
                                                        OT +{totalOtHours}h
                                                    </Tag>
                                                )}
                                            </div>
                                        </Tooltip>
                                    ) : (
                                        <div
                                            style={{
                                                width: "70%",
                                                height: 22,
                                                borderRadius: 6,
                                                background: "var(--surface-muted)",
                                            }}
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>

            {/* Pagination nhân viên */}
            <div
                style={{
                    marginTop: 12,
                    display: "flex",
                    justifyContent: "flex-end",
                }}
            >
                <Pagination
                    size="small"
                    current={employeePage}
                    pageSize={EMP_PAGE_SIZE}
                    total={employeesFiltered.length}
                    onChange={setEmployeePage}
                    showSizeChanger={false}
                    showTotal={(total) => t("workSchedule.totalEmployees", { total })}
                />
            </div>

            {/* Modal thêm/sửa lịch làm việc đơn lẻ */}
            <Modal
                open={isModalOpen}
                title={editingRecord ? t("workSchedule.editTitle") : t("workSchedule.addTitle")}
                onCancel={() => {
                    setModalOpen(false);
                    setEditingRecord(null);
                    setSelectedCell(null);
                }}
                onOk={handleModalOk}
                okText={editingRecord ? t("common.save") : t("common.add")}
                cancelText={t("common.cancel")}
                footer={(_, { OkBtn, CancelBtn }) => (
                    <div className="flex justify-between">
                        {editingRecord && (
                            <Popconfirm
                                title={t("workSchedule.deleteConfirm")}
                                onConfirm={handleDelete}
                            >
                                <Button
                                    danger
                                    icon={<IconWrapper Icon={Trash} color="#ff4d4f" />}
                                >
                                    {t("common.delete")}
                                </Button>
                            </Popconfirm>
                        )}

                        <div className="flex gap-2 ml-auto">
                            <CancelBtn />
                            <OkBtn />
                        </div>
                    </div>
                )}
            >
                <Form<WorkScheduleFormValues> layout="vertical" form={form}>
                    <Form.Item
                        label={t("salary.table.employee")}
                        name="employeeId"
                        rules={[{ required: true, message: t("contract.selectEmployee") }]}
                    >
                        <Select
                            showSearch
                            optionFilterProp="label"
                            options={employees.map((e: any) => ({
                                label: e.fullName || e.name,
                                value: e.id,
                            }))}
                        />
                    </Form.Item>

                    <Form.Item
                        label={t("workSchedule.workDate")}
                        name="date"
                        rules={[{ required: true, message: t("overtime.selectDate") }]}
                    >
                        <DatePicker style={{ width: "100%" }} format="YYYY-MM-DD" />
                    </Form.Item>

                    <Form.Item
                        label={t("workSchedule.shift")}
                        name="shiftTemplateId"
                        rules={[{ required: true, message: t("workSchedule.selectShift") }]}
                    >
                        <Select
                            showSearch
                            allowClear
                            optionFilterProp="label"
                            options={templates.map((t: ShiftTemplate) => ({
                                label: `${t.code} – ${t.name}`,
                                value: t.id,
                            }))}
                        />
                    </Form.Item>

                    <Form.Item label={t("common.note")} name="note">
                        <Input.TextArea rows={3} />
                    </Form.Item>
                </Form>
            </Modal>

            {/* Modal BULK CREATE */}
            <Modal
                open={bulkCreateOpen}
                title={t("workSchedule.bulkCreate")}
                onCancel={() => {
                    setBulkCreateOpen(false);
                    bulkCreateForm.resetFields();
                }}
                onOk={handleBulkCreateOk}
                okText={t("workSchedule.createSchedule")}
                cancelText={t("common.cancel")}
            >
                <Form<BulkCreateFormValues> layout="vertical" form={bulkCreateForm}>
                    <Form.Item label={t("employee.departmentShort")} name="departmentId">
                        <Select
                            allowClear
                            placeholder={t("workSchedule.selectDepartmentOptional")}
                            options={departments.map((d: any) => ({
                                label: d.name,
                                value: d.id,
                            }))}
                        />
                    </Form.Item>

                    <Form.Item label={t("salary.table.employee")} name="employeeIds">
                        <Select
                            mode="multiple"
                            allowClear
                            placeholder={t("workSchedule.selectEmployeesOptional")}
                            showSearch
                            optionFilterProp="label"
                            options={employees.map((e: any) => ({
                                label: e.fullName || e.name,
                                value: e.id,
                            }))}
                        />
                    </Form.Item>

                    <Form.Item
                        label={t("workSchedule.dateRange")}
                        name="range"
                        rules={[{ required: true, message: t("workSchedule.dateRangeRequired") }]}
                    >
                        <RangePicker style={{ width: "100%" }} format="YYYY-MM-DD" />
                    </Form.Item>

                    <Form.Item label={t("workSchedule.daysOfWeek")} name="daysOfWeek">
                        <Checkbox.Group
                            options={[
                                { label: (t("workSchedule.weekdaysLong", { returnObjects: true }) as string[])[0], value: 0 },
                                { label: (t("workSchedule.weekdaysLong", { returnObjects: true }) as string[])[1], value: 1 },
                                { label: (t("workSchedule.weekdaysLong", { returnObjects: true }) as string[])[2], value: 2 },
                                { label: (t("workSchedule.weekdaysLong", { returnObjects: true }) as string[])[3], value: 3 },
                                { label: (t("workSchedule.weekdaysLong", { returnObjects: true }) as string[])[4], value: 4 },
                                { label: (t("workSchedule.weekdaysLong", { returnObjects: true }) as string[])[5], value: 5 },
                                { label: (t("workSchedule.weekdaysLong", { returnObjects: true }) as string[])[6], value: 6 },
                            ]}
                        />
                    </Form.Item>

                    <Form.Item
                        label={t("workSchedule.shift")}
                        name="shiftTemplateId"
                        rules={[{ required: true, message: t("workSchedule.selectShift") }]}
                    >
                        <Select
                            showSearch
                            optionFilterProp="label"
                            placeholder={t("workSchedule.selectShift")}
                            options={templates.map((t: ShiftTemplate) => ({
                                label: `${t.code} – ${t.name}`,
                                value: t.id,
                            }))}
                        />
                    </Form.Item>

                    <Form.Item label={t("common.note")} name="note">
                        <Input.TextArea rows={3} />
                    </Form.Item>

                    <Form.Item
                        name="overwrite"
                        valuePropName="checked"
                        initialValue={true}
                    >
                        <Checkbox>{t("workSchedule.overwrite")}</Checkbox>
                    </Form.Item>
                </Form>
            </Modal>

            {/* Modal BULK DELETE */}
            <Modal
                open={bulkDeleteOpen}
                title={t("workSchedule.bulkDelete")}
                onCancel={() => {
                    setBulkDeleteOpen(false);
                    bulkDeleteForm.resetFields();
                }}
                onOk={handleBulkDeleteOk}
                okText={t("workSchedule.deleteSchedule")}
                cancelText={t("common.cancel")}
            >
                <Form<BulkDeleteFormValues> layout="vertical" form={bulkDeleteForm}>
                    <Form.Item label={t("employee.departmentShort")} name="departmentId">
                        <Select
                            allowClear
                            placeholder={t("workSchedule.selectDepartmentOptional")}
                            options={departments.map((d: any) => ({
                                label: d.name,
                                value: d.id,
                            }))}
                        />
                    </Form.Item>

                    <Form.Item label={t("salary.table.employee")} name="employeeIds">
                        <Select
                            mode="multiple"
                            allowClear
                            placeholder={t("workSchedule.selectEmployeesOptional")}
                            showSearch
                            optionFilterProp="label"
                            options={employees.map((e: any) => ({
                                label: e.fullName || e.name,
                                value: e.id,
                            }))}
                        />
                    </Form.Item>

                    <Form.Item
                        label={t("workSchedule.deleteRange")}
                        name="range"
                        rules={[{ required: true, message: t("workSchedule.dateRangeRequired") }]}
                    >
                        <RangePicker style={{ width: "100%" }} format="YYYY-MM-DD" />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};
