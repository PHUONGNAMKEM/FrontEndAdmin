import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import React, { useEffect, useRef, useState } from "react";
import {
    Table,
    Input,
    Space,
    Pagination,
    Select,
    Card,
    Typography,
    Button,
    Popconfirm,
    Descriptions,
    message,
    notification,
    List,
} from "antd";

import { IconWrapper } from "@components/customsIconLucide/IconWrapper";

import {
    Edit3,
    Trash,
    Check,
    Ban,
    Search,
    AlignJustify,
    PanelLeft,
    StepBack,
} from "lucide-react";

import { useNavigate, useSearchParams } from "react-router-dom";
import { useTrainingRecordStore } from "src/stores/training_record/useTrainingRecordStore";

const { Title } = Typography;

const getStatusOptions = (t: TFunction) => [
    { value: null, label: t("common.all") },
    { value: 0, label: t("training.status.learning") },
    { value: 1, label: t("training.status.completed") },
    { value: 2, label: t("training.status.notCompleted") },
    { value: 3, label: t("training.status.failed") },
];

export const TrainingRecordAllPage = () => {
    const { t } = useTranslation();
    const {
        records,
        meta,
        fetchRecords,
        setCourseId,
        setStatus,
        filters,
        selected,
        setSelected,
        updateRecord,
        deleteRecord,
    } = useTrainingRecordStore();

    // ======================
    // VIEW MODE STATE
    // ======================
    const [viewMode, setViewMode] = useState<"list" | "detail">("list");
    const [isEditing, setIsEditing] = useState(false);
    const [editedRecord, setEditedRecord] = useState<any>(null);

    const [searchParams, setSearchParams] = useSearchParams();

    const courseIdQuery = searchParams.get("courseId") || "";
    const searchQuery = searchParams.get("search") || "";

    const statusQuery = searchParams.get("status");
    const statusNumber =
        statusQuery === null || statusQuery === "" ? null : Number(statusQuery);

    const [searchName, setSearchName] = useState(searchQuery);

    const currentPage = parseInt(searchParams.get("current") || "1");
    const currentSize = parseInt(searchParams.get("pageSize") || "10");

    const isFirst = useRef(true);
    // reset filters when opening ALL page
    useEffect(() => {
        setCourseId("");
        setStatus(null);
        setSelected(null);
    }, []);

    /** INIT FILTERS FROM URL */


    /** FETCH DATA */
    useEffect(() => {
        if (isFirst.current) {
            isFirst.current = false;
            return;
        }

        fetchRecords(currentPage, currentSize);
    }, [filters, currentPage, currentSize]);

    const handleSearchChange = (value: string) => {
        setSearchName(value);

        setSearchParams({
            courseId: courseIdQuery,
            search: value,
            status:
                filters.status === null ? "" : filters.status?.toString() || "",
            current: "1",
            pageSize: currentSize.toString(),
        });
    };

    const handleStatusChange = (value: number | null) => {
        setStatus(value);

        setSearchParams({
            courseId: courseIdQuery,
            search: searchName || "",
            status: value === null ? "" : value.toString(),
            current: "1",
            pageSize: currentSize.toString(),
        });
    };

    const handlePageChange = (current: number, pageSize: number) => {
        setSearchParams({
            courseId: courseIdQuery,
            search: searchName,
            status:
                filters.status === null ? "" : filters.status?.toString() || "",
            current: current.toString(),
            pageSize: pageSize.toString(),
        });
    };

    /* FILTER LOCAL BY NAME */
    const filteredRecords = records.filter((r) =>
        r.employeeName.toLowerCase().includes(searchName.toLowerCase())
    );

    const toggleEdit = () => {
        if (!selected) return;
        setIsEditing(!isEditing);
        setEditedRecord({ ...selected });
    };

    const updateField = (field: keyof typeof editedRecord, value: any) => {
        setEditedRecord((prev: any) => ({ ...prev, [field]: value }));
    };

    const handleUpdate = async () => {
        if (!selected) return;

        const changed: any = {};
        Object.entries(editedRecord).forEach(([key, newVal]) => {
            const oldVal = (selected as any)[key];
            if (oldVal !== newVal) changed[key] = newVal;
        });

        if (Object.keys(changed).length === 0) {
            message.info(t("payroll.noChanges"));
            return;
        }

        try {
            await updateRecord(selected.id, changed);
            setSelected(selected ? { ...selected, ...changed } : selected);
            notification.success({ message: t("common.updateSuccess") });
            setIsEditing(false);
        } catch {
            notification.error({ message: t("common.updateFailed") });
        }
    };

    const confirmDelete = async () => {
        if (!selected) return;

        try {
            await deleteRecord(selected.id);
            notification.success({ message: t("common.deleteSuccess") });
            setSelected(null);
            setViewMode("list");
        } catch {
            notification.error({ message: t("common.deleteFailed") });
        }
    };

    const columns = [
        { title: t("salary.table.employee"), dataIndex: "employeeName" },
        { title: t("overview.employeeCode"), dataIndex: "employeeCode" },
        { title: t("training.courseLabel"), dataIndex: "courseName" },
        { title: t("training.score"), dataIndex: "score" },
        {
            title: t("common.status"),
            dataIndex: "status",
            render: (s: number) => {
                if (s === 0) return t("training.status.learning");
                if (s === 1) return t("training.status.completed");
                if (s === 2) return t("training.status.notCompleted");
                return t("training.status.failed");
            },
        },
        { title: t("common.note"), dataIndex: "evaluationNote", ellipsis: true },
    ];
    const navigate = useNavigate();

    return (
        <div style={{ background: "var(--surface)", padding: 16, borderRadius: 8 }}>
            {/* ===== HEADER TOOLBAR ===== */}
            <div className="flex items-center justify-between mb-4">
                <Input
                    prefix={<IconWrapper Icon={Search} />}
                    placeholder={t("training.searchPlaceholder")}
                    style={{ width: 320 }}
                    allowClear
                    value={searchName}
                    onChange={(e) => handleSearchChange(e.target.value)}
                />

                <Space>
                    <Button
                        size="large"
                        icon={<IconWrapper Icon={StepBack} />}
                        onClick={() => navigate(-1)}
                    >
                        {t("common.goBack")}
                    </Button>
                    {/* ===== SWITCH VIEW BUTTONS ===== */}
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
                                color={
                                    viewMode === "detail" ? "#fff" : undefined
                                }
                            />
                        }
                        onClick={() => setViewMode("detail")}
                    />

                    <Select
                        style={{ width: 240 }}
                        value={filters.status ?? null}
                        onChange={handleStatusChange}
                        options={getStatusOptions(t)}
                    />
                </Space>
            </div>

            {/* ===== VIEW: LIST ===== */}
            {viewMode === "list" ? (
                <>
                    <Table
                        columns={columns}
                        dataSource={filteredRecords}
                        rowKey="id"
                        pagination={false}
                        onRow={(record) => ({
                            onClick: () => {
                                setSelected(record);
                                setIsEditing(false);
                                setViewMode("detail");
                            },
                        })}
                    />

                    <div className="mt-4 text-center">
                        <Pagination
                            current={meta?.current}
                            total={meta?.total}
                            pageSize={meta?.pageSize}
                            onChange={handlePageChange}
                        />
                    </div>
                </>
            ) : (
                /* ===== VIEW: DETAIL (2 PANEL) ===== */
                <div style={{ display: "flex", gap: 16 }}>
                    {/* LEFT LIST PANEL */}
                    <Card style={{ flex: "1 0 25%", minWidth: 320 }} bodyStyle={{ padding: 8 }}>
                        <List
                            dataSource={filteredRecords}
                            renderItem={(item) => (
                                <List.Item
                                    onClick={() => {
                                        setSelected(item);
                                        setIsEditing(false);
                                    }}
                                    style={{
                                        cursor: "pointer",
                                        background:
                                            selected?.id === item.id
                                                ? "var(--surface-selected)"
                                                : "transparent",
                                        borderRadius: 6,
                                        padding: 8,
                                    }}
                                >
                                    <div>
                                        <div style={{ fontWeight: 600 }}>
                                            {item.employeeName}
                                        </div>
                                        <div
                                            style={{
                                                fontSize: 12,
                                                color: "#888",
                                            }}
                                        >
                                            {item.courseName}
                                        </div>
                                    </div>
                                </List.Item>
                            )}
                        />
                        <div style={{ marginTop: 16, textAlign: "center" }}>
                            <Pagination
                                current={meta?.current}
                                total={meta?.total}
                                pageSize={meta?.pageSize}
                                onChange={handlePageChange}
                            />
                        </div>
                    </Card>

                    {/* RIGHT DETAIL PANEL */}
                    <Card style={{ flex: 1 }}>
                        {selected ? (
                            <>
                                <div className="flex items-center justify-between mb-4">
                                    <Title level={4} style={{ margin: 0 }}>
                                        {selected.employeeName}
                                    </Title>

                                    <Space>
                                        <Button
                                            type="text"
                                            icon={<IconWrapper Icon={Edit3} />}
                                            onClick={toggleEdit}
                                        />

                                        <Popconfirm
                                            title={t("training.deleteConfirm")}
                                            onConfirm={confirmDelete}
                                        >
                                            <Button
                                                danger
                                                icon={<IconWrapper Icon={Trash} color="#ff4d4f" />}
                                            >
                                                {t("common.delete")}
                                            </Button>
                                        </Popconfirm>
                                    </Space>
                                </div>

                                <Descriptions bordered column={1} size="middle">
                                    <Descriptions.Item label={t("employee.code")}>
                                        {selected.employeeCode}
                                    </Descriptions.Item>

                                    <Descriptions.Item label={t("training.courseLabel")}>
                                        {selected.courseName}
                                    </Descriptions.Item>

                                    <Descriptions.Item label={t("training.score")}>
                                        {isEditing ? (
                                            <Input
                                                value={editedRecord?.score}
                                                type="number"
                                                onChange={(e) =>
                                                    updateField(
                                                        "score",
                                                        Number(e.target.value)
                                                    )
                                                }
                                            />
                                        ) : (
                                            selected.score
                                        )}
                                    </Descriptions.Item>

                                    <Descriptions.Item label={t("common.status")}>
                                        {isEditing ? (
                                            <Select
                                                className="w-full"
                                                value={editedRecord?.status}
                                                options={[
                                                    {
                                                        value: 0,
                                                        label: t("training.status.learning"),
                                                    },
                                                    {
                                                        value: 1,
                                                        label: t("training.status.completed"),
                                                    },
                                                    {
                                                        value: 2,
                                                        label: t("training.status.notCompleted"),
                                                    },
                                                    {
                                                        value: 3,
                                                        label: t("training.status.failed"),
                                                    },
                                                ]}
                                                onChange={(v) =>
                                                    updateField("status", v)
                                                }
                                            />
                                        ) : (
                                            getStatusOptions(t).find(
                                                (x) =>
                                                    x.value === selected.status
                                            )?.label
                                        )}
                                    </Descriptions.Item>

                                    <Descriptions.Item label={t("common.note")}>
                                        {isEditing ? (
                                            <Input.TextArea
                                                value={
                                                    editedRecord?.evaluationNote
                                                }
                                                onChange={(e) =>
                                                    updateField(
                                                        "evaluationNote",
                                                        e.target.value
                                                    )
                                                }
                                            />
                                        ) : (
                                            selected.evaluationNote || "—"
                                        )}
                                    </Descriptions.Item>
                                </Descriptions>

                                {isEditing && (
                                    <div className="flex justify-end mt-4">
                                        <Button
                                            icon={<Ban size={16} />}
                                            onClick={() => setIsEditing(false)}
                                        >
                                            {t("common.cancel")}
                                        </Button>

                                        <Button
                                            className="ml-4"
                                            type="primary"
                                            icon={<Check size={16} />}
                                            onClick={handleUpdate}
                                        >
                                            {t("common.update")}
                                        </Button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <p>{t("training.selectHint")}</p>
                        )}
                    </Card>
                </div>
            )}
        </div>
    );
};
