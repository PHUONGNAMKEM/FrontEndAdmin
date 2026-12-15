import { useTranslation } from "react-i18next";
import React, { useEffect, useState } from "react";
import {
    Table, Space, Button, Input, Card, Descriptions, List, Typography, message, Dropdown, Pagination, Popconfirm, Modal, Form,
    notification,
    Select,
    Avatar,
    Divider,
} from "antd";
import {
    SearchOutlined,
    EditOutlined,
    DeleteOutlined,
    EllipsisOutlined,
} from "@ant-design/icons";
import { IconWrapper } from "@components/customsIconLucide/IconWrapper";
import { AlignJustify, PanelLeft, Check, CirclePlus, Edit3, Trash, Search, Ban, Download } from "lucide-react";
import { useOutletContext, useSearchParams } from "react-router-dom";
import { HeaderOutletContextType } from "src/types/layout/HeaderOutletContextType";
import { useDepartmentStore } from "src/stores/useDepartmentStore";
import { Department } from "src/types/department/Department";
import { useEmployeeStore } from "src/stores/useEmployeeStore";
import { useExcelStore } from "src/stores/report/excel";
import dayjs from "dayjs";

const { Title } = Typography;

export const DepartmentPage = () => {
    const { t } = useTranslation();
    const [viewMode, setViewMode] = useState<"list" | "detail">("list");
    const [selectedDept, setSelectedDept] = useState<Department | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editedDept, setEditedDept] = useState<Department | null>(null);
    const [form] = Form.useForm();

    const {
        departments,
        meta,
        fetchDepartment,
        addDepartment,
        updateDepartment,
        deleteDepartment,
        isModalOpen,
        setModalOpen,
    } = useDepartmentStore();

    const { employees, fetchEmployees, meta: metaEmployee } = useEmployeeStore();

    const [searchParams, setSearchParams] = useSearchParams();
    const currentPage = parseInt(searchParams.get("current") || "1");
    const currentSize = parseInt(searchParams.get("pageSize") || "10");

    // Fetch data Department
    useEffect(() => {
        fetchDepartment(currentPage, currentSize);
        fetchEmployees(undefined, metaEmployee?.total);
    }, [currentPage, currentSize]);

    // Update selectedDept khi departments thay đổi, cho view Detail bên phải thay đổi
    useEffect(() => {
        if (selectedDept) {
            const updated = departments.find(p => p.id === selectedDept.id);
            if (updated) {
                setSelectedDept(updated);
            }
        }
    }, [departments]);

    const handlePageChange = (current: number, pageSize: number) => {
        setSearchParams({
            current: current.toString(),
            pageSize: pageSize.toString(),
        });
    };

    // Header
    const { setHeaderContent } = useOutletContext<HeaderOutletContextType>();
    useEffect(() => {
        setHeaderContent(
            <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-[var(--text-color)]">
                    {t("department.total")} <span>{meta?.total || 0}</span>
                </h2>
            </div>
        );
        return () => setHeaderContent(null);
    }, [setHeaderContent, meta?.total, t]);

    // Toggle edit cho Update phòng ban
    const handleEditToggle = () => {
        setIsEditing(!isEditing);
        if (selectedDept) setEditedDept({ ...selectedDept });
    };

    const handleChange = (field: keyof Department, value: any) => {
        setEditedDept((prev) => (prev ? { ...prev, [field]: value } : prev));
    };

    const handleCancel = () => {
        setIsEditing(!isEditing);
    }

    const handleUpdate = async () => {
        if (!editedDept || !selectedDept) return;

        const changedFields: Partial<Department> = {};
        Object.entries(editedDept).forEach(([key, newValue]) => {
            const oldValue = selectedDept[key as keyof Department];
            if (newValue !== oldValue && newValue !== undefined) {
                changedFields[key as keyof Department] = newValue as any;
            }
        });

        if (Object.keys(changedFields).length === 0) {
            message.info(t("common.noChanges"));
            return;
        }

        try {
            await updateDepartment!(selectedDept.id!, changedFields);
            notification.success({ message: t("department.updateSuccess") });

            // Cập nhật hiển thị
            setSelectedDept((prev) => (prev ? { ...prev, ...changedFields } : prev));
            setIsEditing(false);
            fetchDepartment(currentPage, currentSize);
        } catch (err) {
            console.error("Update department failed:", err);
            notification.error({
                message: t("department.updateFailed"),
                description: (err as any)?.message || t("common.tryAgain"),
            });
        }
    };

    // Xóa phòng ban
    const confirmDelete = async () => {
        if (!selectedDept?.id) return;
        try {
            await deleteDepartment!(selectedDept.id);
            notification.success({ message: t("department.deleteSuccess") });
            setSelectedDept(null);
            fetchDepartment(currentPage, currentSize);
        } catch (err) {
            console.error("Delete department failed:", err);
            notification.error({
                message: t("department.deleteFailed"),
                description: (err as any)?.message || t("common.tryAgain"),
            });
        }
    };

    // Thêm mới phòng ban
    const handleAdd = async () => {
        try {
            const values = await form.validateFields();
            await addDepartment!(values);
            notification.success({ message: t("department.createSuccess") });

            setModalOpen(false);
            form.resetFields();
            fetchDepartment(currentPage, currentSize);
        } catch (err) {
            notification.error({
                message: t("department.createFailed"),
                description: (err as any)?.message || t("common.tryAgain"),
            });
        }
    };

    const columns = [
        {
            title: t("department.name"),
            dataIndex: "name",
            key: "name",
        },
        {
            title: t("common.description"),
            dataIndex: "description",
            key: "description",
            ellipsis: true,
        },
        {
            title: t("common.employeeCount"),
            dataIndex: "employeesCount",
            key: "employeesCount",
        },
        {
            title: t("department.manager"),
            dataIndex: "managerName",
            key: "managerName",
            render: (text: string) => text || "—",
        },
    ];

    // Employee Options để bỏ vào option trong Select input
    const employeeOptions = employees
        .filter(
            (emp) =>
                emp.positionId === "B8E14F90-BD6A-415E-A105-6AA098BA92B5" ||
                emp.positionName! === "Trưởng phòng" ||
                emp.positionId === "f33bf738-822b-4225-bc79-123006245744"
        )
        .map((emp) => ({
            value: emp.id,
            label: emp.fullName,
            email: emp.email,
            avatarUrl: emp.avatarUrl,
        }));

    // Reset form khi click đổi nhân viên
    const handleChangeItem = (selectedEmployee: Department) => {
        if (selectedEmployee) {
            setSelectedDept(selectedEmployee);
            setSelectedDept({ ...selectedEmployee });
            setIsEditing(false); // tắt chế độ edit nếu đang bật
        } else {
            setSelectedDept(null);
        }
    }

    // Tải báo cáo chấm công theo phòng ban
    const { downloadAttendanceReport, downloadSalaryTableReport } = useExcelStore();

    const [searchText, setSearchText] = useState("");
    const handleSearch = () => {
        fetchDepartment(1, currentSize, searchText);
        setSearchParams({
            current: "1",
            pageSize: String(currentSize),
            q: searchText
        });
    };

    return (
        <div style={{ background: "var(--surface)", padding: 16, borderRadius: 8 }}>
            {/* ===== HEADER TOOLBAR ===== */}
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 16,
                    alignItems: "center",
                }}
            >
                <div className="flex items-center">
                    <Input
                        placeholder={t("department.searchPlaceholder")}
                        prefix={<IconWrapper Icon={Search} />}
                        style={{ width: 320 }}
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        onPressEnter={handleSearch}
                    />
                </div>

                <Space>
                    <Button
                        size="large"
                        type={viewMode === "list" ? "primary" : "default"}
                        icon={<IconWrapper Icon={AlignJustify} color={viewMode === "list" ? "#fff" : undefined} />}
                        onClick={() => setViewMode("list")}
                    />
                    <Button
                        size="large"
                        type={viewMode === "detail" ? "primary" : "default"}
                        icon={<IconWrapper Icon={PanelLeft} color={viewMode === "detail" ? "#fff" : undefined} />}
                        onClick={() => setViewMode("detail")}
                    />
                    <Button
                        type="primary"
                        size="large"
                        icon={<IconWrapper Icon={CirclePlus} color="#fff" />}
                        onClick={() => setModalOpen(true)}
                    >
                        {t("department.add")}
                    </Button>
                    <Dropdown
                        menu={{
                            items: [
                                { key: "1", label: t("common.option1") },
                                { key: "2", label: t("common.option2") },
                            ],
                        }}
                    >
                        <Button size="large" icon={<EllipsisOutlined />} />
                    </Dropdown>
                </Space>
            </div>

            {/* ===== VIEW ===== */}
            {viewMode === "list" ? (
                <Table
                    columns={columns}
                    dataSource={departments}
                    rowKey="id"
                    pagination={{
                        current: meta?.current || 1,
                        pageSize: meta?.pageSize || 10,
                        total: meta?.total || 0,
                        onChange: handlePageChange,
                    }}
                    onRow={(record) => ({
                        onClick: () => {
                            setSelectedDept(record);
                            setViewMode("detail");
                        },
                    })}
                />
            ) : (
                <div style={{ display: "flex", gap: 16 }}>
                    <div className="flex flex-col">
                        {/* DANH SÁCH BÊN TRÁI */}
                        <Card
                            style={{ flex: "1 0 25%", minWidth: 320 }}
                            bodyStyle={{ padding: 8 }}
                        >
                            <List
                                dataSource={departments}
                                renderItem={(item: Department) => (
                                    <List.Item
                                        // onClick={() => setSelectedDept(item)}
                                        onClick={() => handleChangeItem(item)}
                                        style={{
                                            cursor: "pointer",
                                            background:
                                                selectedDept?.id === item.id
                                                    ? "var(--surface-selected)"
                                                    : "transparent",
                                            borderRadius: 6,
                                            padding: 8,
                                        }}
                                    >
                                        <div>
                                            <div style={{ fontWeight: 600 }}>
                                                {item.name}
                                            </div>
                                            <div
                                                style={{
                                                    fontSize: 12,
                                                    color: "#888",
                                                }}
                                            >
                                                {t("department.employeesCount", { count: item.employeesCount })}
                                            </div>
                                        </div>
                                    </List.Item>
                                )}
                            />
                        </Card>
                        <div style={{ marginTop: 16, textAlign: "center" }}>
                            <Pagination
                                current={meta?.current}
                                total={meta?.total}
                                pageSize={meta?.pageSize}
                                onChange={handlePageChange}
                            />
                        </div>
                    </div>

                    {/* CHI TIẾT BÊN PHẢI */}
                    <Card style={{ flex: 1 }}>
                        {selectedDept ? (
                            <>
                                <div className="flex items-center justify-between mb-4">
                                    <Title level={4} style={{ margin: 0 }}>
                                        {isEditing ? (
                                            <Input
                                                className="!w-60"
                                                value={editedDept?.name}
                                                onChange={(e) =>
                                                    handleChange(
                                                        "name",
                                                        e.target.value
                                                    )
                                                }
                                            />
                                        ) : (
                                            selectedDept.name
                                        )}
                                    </Title>
                                    <Space>
                                        <Button
                                            type="text"
                                            icon={<IconWrapper Icon={Edit3} />}
                                            onClick={handleEditToggle}
                                        />
                                        <Popconfirm
                                            title={t("department.deleteTitle")}
                                            description={t("department.deleteConfirm")}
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
                                    <Descriptions.Item label={t("common.description")}>
                                        {isEditing ? (
                                            <Input.TextArea
                                                value={editedDept?.description}
                                                onChange={(e) =>
                                                    handleChange(
                                                        "description",
                                                        e.target.value
                                                    )
                                                }
                                            />
                                        ) : (
                                            selectedDept.description
                                        )}
                                    </Descriptions.Item>
                                    <Descriptions.Item label={t("department.manager")}>
                                        {isEditing ? (
                                            // <Input.TextArea
                                            //     value={editedDept?.managerName}
                                            //     onChange={(e) =>
                                            //         handleChange(
                                            //             "description",
                                            //             e.target.value
                                            //         )
                                            //     }
                                            // />
                                            <Select
                                                value={editedDept?.managerId}
                                                className="w-full"
                                                placeholder={t("department.selectManager")}
                                                options={employeeOptions}
                                                showSearch // cho phép gõ để lọc
                                                optionFilterProp="label"
                                                filterOption={(input, option) => // input là mình gõ vô, option nào include input thì hiện ra
                                                    (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
                                                }
                                                optionRender={(option) =>
                                                (
                                                    <div className="flex items-center gap-2">
                                                        <Avatar src={option.data.avatarUrl} />
                                                        <div>
                                                            <div style={{ fontWeight: 500 }}>{option.data.label}</div>
                                                            <div style={{ fontSize: 12, color: "#888" }}>{option.data.email}</div>
                                                        </div>
                                                    </div>
                                                )}
                                                onChange={(value) => handleChange("managerId", value)}
                                            />
                                        ) : (
                                            selectedDept.managerName || "—"
                                        )}
                                    </Descriptions.Item>
                                    {/* <Descriptions.Item label="Số nhân viên">
                                        {isEditing ? (
                                            <Select
                                                className="w-full"
                                                placeholder="Chọn số lượng nhân viên"
                                                options={[1, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(
                                                    (num) => ({
                                                        value: num,
                                                        label: `${num}`,
                                                    })
                                                )}
                                                value={editedDept?.employeesCount}
                                                onChange={(value) => handleChange("employeesCount", value)}
                                                showSearch // cho phép gõ để lọc
                                                optionFilterProp="label"
                                                filterOption={(input, option) => // input là mình gõ vô, option nào include input thì hiện ra
                                                    (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
                                                }
                                            />
                                        ) : (
                                            selectedDept.employeesCount || "—"
                                        )}
                                    </Descriptions.Item> */}
                                </Descriptions>



                                {isEditing && (
                                    <div className="flex justify-end mt-4">
                                        <Button
                                            type="default"
                                            icon={<Ban size={16} />}
                                            onClick={handleCancel}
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

                                <Button
                                    className="w-full mt-4"
                                    size="large"
                                    icon={<IconWrapper Icon={Download} color="#1677ff" />}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        downloadAttendanceReport({ fromDate: dayjs().format("YYYY-MM-DD"), endDate: dayjs().format("YYYY-MM-DD"), departmentId: selectedDept.id! });
                                    }}
                                >
                                    {t("department.exportAttendance")}
                                </Button>
                                <Button
                                    className="w-full mt-4"
                                    size="large"
                                    icon={<IconWrapper Icon={Download} color="#1677ff" />}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        downloadSalaryTableReport({ fromDate: dayjs().format("YYYY-MM-DD"), endDate: dayjs().format("YYYY-MM-DD"), departmentId: selectedDept.id! });
                                    }}
                                >
                                    {t("department.exportRewardPenalty")}
                                </Button>
                            </>
                        ) : (
                            <p>{t("department.selectHint")}</p>
                        )}
                    </Card>
                </div>
            )}

            {/* MODAL THÊM MỚI */}
            <Modal
                title={t("department.addTitle")}
                open={isModalOpen}
                onCancel={() => setModalOpen(false)}
                onOk={handleAdd}
                okText={t("common.add")}
                cancelText={t("common.cancel")}
            >
                <Form form={form} layout="vertical">
                    <Form.Item
                        label={t("department.name")}
                        name="name"
                        rules={[
                            { required: true, message: t("common.nameRequired") },
                        ]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item label={t("common.description")} name="description">
                        <Input.TextArea rows={3} />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

