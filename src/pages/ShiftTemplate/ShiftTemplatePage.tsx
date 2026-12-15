import { useTranslation } from "react-i18next";
import React, { useState, useEffect } from "react";
import {
    Table, Button, Space, Input, Modal, Form, Typography, notification,
    Popconfirm, Descriptions, Card, List, Pagination, Row, Col, Tag
} from "antd";

import { AlignJustify, PanelLeft, CirclePlus, Edit3, Trash, Ban, Check, Search, Grid2X2 } from "lucide-react";
import { IconWrapper } from "@components/customsIconLucide/IconWrapper";

import { useShiftTemplateStore } from "src/stores/shift/useShiftTemplateStore";
import { useSearchParams, useOutletContext } from "react-router-dom";

import { HeaderOutletContextType } from "src/types/layout/HeaderOutletContextType";
import { ShiftTemplate } from "src/types/shift/ShiftTemplate";

const { Title } = Typography;

export const ShiftTemplatePage = () => {
    const { t } = useTranslation();

    const [viewMode, setViewMode] = useState<"dashboard" | "list" | "detail">("dashboard");
    const [selectedItem, setSelectedItem] = useState<ShiftTemplate | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editedItem, setEditedItem] = useState<Partial<ShiftTemplate> | null>(null);

    const [searchText, setSearchText] = useState("");
    const [form] = Form.useForm();

    const {
        templates, meta, fetchTemplates, addTemplate, updateTemplate,
        deleteTemplate, isModalOpen, setModalOpen
    } = useShiftTemplateStore();

    const [searchParams, setSearchParams] = useSearchParams();
    const currentPage = parseInt(searchParams.get("current") || "1");
    const currentSize = parseInt(searchParams.get("pageSize") || "10");

    // ===== FETCH =====
    useEffect(() => {
        fetchTemplates(currentPage, currentSize, searchText);
    }, [currentPage, currentSize]);

    const handlePageChange = (current: number, pageSize: number) => {
        setSearchParams({
            current: String(current),
            pageSize: String(pageSize)
        });
    };

    // ===== HEADER =====
    const { setHeaderContent } = useOutletContext<HeaderOutletContextType>();
    useEffect(() => {
        setHeaderContent(
            <h2 className="text-xl font-bold text-[var(--text-color)]">
                {t("shiftTemplate.total")} <span>{meta?.total || 0}</span>
            </h2>
        );
        return () => setHeaderContent(null);
    }, [meta?.total, t]);

    // ===== CRUD =====
    const handleEditToggle = () => {
        setIsEditing(!isEditing);
        if (selectedItem) setEditedItem({ ...selectedItem });
    };

    const handleChange = (field: keyof ShiftTemplate, value: any) => {
        setEditedItem((prev) => (prev ? { ...prev, [field]: value } : prev));
    };

    const handleUpdate = async () => {
        if (!selectedItem || !editedItem) return;

        const changed: Partial<ShiftTemplate> = {};
        Object.entries(editedItem).forEach(([k, v]) => {
            const oldVal = selectedItem[k as keyof ShiftTemplate];
            if (v !== oldVal) changed[k as keyof ShiftTemplate] = v as any;
        });

        if (Object.keys(changed).length === 0) {
            notification.info({ message: t("common.noChangesShort") });
            return;
        }

        try {
            await updateTemplate(selectedItem.id, changed);
            notification.success({ message: t("common.updateSuccess") });
            fetchTemplates(currentPage, currentSize, searchText);
            setSelectedItem({ ...selectedItem, ...changed });
            setIsEditing(false);
        } catch {
            notification.error({ message: t("common.updateFailed") });
        }
    };

    const confirmDelete = async () => {
        if (!selectedItem) return;
        try {
            await deleteTemplate(selectedItem.id);
            notification.success({ message: t("common.deleteSuccess") });
            setSelectedItem(null);
            fetchTemplates(currentPage, currentSize, searchText);
        } catch (error: any) {
            notification.error({ message: t("common.deleteFailed"), description: error.message });
        }
    };

    const handleAdd = async () => {
        try {
            const values = await form.validateFields();
            await addTemplate(values);
            notification.success({ message: t("common.createSuccessShort") });
            form.resetFields();
            setModalOpen(false);
            fetchTemplates(currentPage, currentSize, searchText);
        } catch {
            notification.error({ message: t("common.createFailed") });
        }
    };

    const handleSearch = () => {
        fetchTemplates(1, currentSize, searchText);
        setSearchParams({
            current: "1",
            pageSize: String(currentSize),
            q: searchText
        });
    };

    // ===== COLUMNS TABLE =====
    const columns = [
        { title: t("shiftTemplate.code"), dataIndex: "code", key: "code" },
        { title: t("shiftTemplate.name"), dataIndex: "name", key: "name" },
        {
            title: t("shiftTemplate.time"),
            key: "time",
            render: (_: any, r: ShiftTemplate) => (
                <span>{r.startTime} - {r.endTime}</span>
            )
        },
        {
            title: t("shiftTemplate.hours"),
            dataIndex: "totalWorkingHours",
            render: (v: number) => <Tag color="blue">{t("common.hours", { count: v })}</Tag>
        }
    ];

    return (
        <div style={{ background: "var(--surface)", padding: 16, borderRadius: 8 }}>

            {/* ===== TOOLBAR ===== */}
            <div className="flex items-center justify-between mb-4">

                <Input
                    placeholder={t("shiftTemplate.searchPlaceholder")}
                    prefix={<IconWrapper Icon={Search} />}
                    style={{ width: 320 }}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    onPressEnter={handleSearch}
                />

                <Space>
                    <Button
                        size="large"
                        type={viewMode === "dashboard" ? "primary" : "default"}
                        icon={<IconWrapper Icon={Grid2X2} color={viewMode === "dashboard" ? "#fff" : undefined} />}
                        onClick={() => setViewMode("dashboard")}
                    />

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
                        {t("shiftTemplate.add")}
                    </Button>
                </Space>
            </div>

            {/* ===== DASHBOARD ===== */}
            {viewMode === "dashboard" && (
                <>
                    <Title level={4}>{t("shiftTemplate.listTitle")}</Title>

                    <Row gutter={[16, 16]} className="mt-2">
                        {templates.map(tpl => (
                            <Col xs={24} sm={12} md={8} lg={6} key={tpl.id}>
                                <Card
                                    hoverable={false}
                                    className="
                                    transition-shadow
                                    duration-300 
                                    cursor-pointer 
                                    hover:shadow-[0_2px_8px_rgba(99,99,99,0.2)]"
                                    onClick={() => {
                                        setSelectedItem(tpl);
                                        setViewMode("detail");
                                    }}
                                >
                                    <Title className="min-h-[48px] max-h-[48px]" level={5}>{tpl.code} – {tpl.name}</Title>
                                    <div>{tpl.startTime} - {tpl.endTime}</div>
                                    <Tag color="blue">{t("common.hours", { count: tpl.totalWorkingHours })}</Tag>
                                </Card>
                            </Col>
                        ))}
                    </Row>

                    <div className="mt-4 text-center">
                        <Pagination
                            current={meta?.current}
                            total={meta?.total}
                            pageSize={meta?.pageSize}
                            onChange={handlePageChange}
                        />
                    </div>
                </>
            )}

            {/* ===== LIST ===== */}
            {viewMode === "list" && (
                <Table
                    columns={columns}
                    dataSource={templates}
                    rowKey="id"
                    pagination={{
                        current: meta?.current,
                        total: meta?.total,
                        pageSize: meta?.pageSize,
                        onChange: handlePageChange
                    }}
                    onRow={(record) => ({
                        onClick: () => {
                            setSelectedItem(record);
                            setViewMode("detail");
                        }
                    })}
                />
            )}

            {/* ===== DETAIL VIEW ===== */}
            {viewMode === "detail" && (
                <div style={{ display: "flex", gap: 16 }}>
                    {/* Left list */}
                    <Card style={{ flex: "0 0 280px" }} bodyStyle={{ padding: 8 }}>
                        <List
                            dataSource={templates}
                            renderItem={(item: ShiftTemplate) => (
                                <List.Item
                                    style={{
                                        cursor: "pointer",
                                        background: selectedItem?.id === item.id ? "var(--surface-selected)" : "transparent",
                                        padding: 8,
                                        borderRadius: 6
                                    }}
                                    onClick={() => {
                                        setSelectedItem(item);
                                        setIsEditing(false);
                                    }}
                                >
                                    <b>{item.code}</b> – {item.name}
                                </List.Item>
                            )}
                        />

                        <Pagination
                            current={meta?.current}
                            total={meta?.total}
                            pageSize={meta?.pageSize}
                            onChange={handlePageChange}
                            className="mt-3 text-center"
                        />
                    </Card>

                    {/* Right detail */}
                    <Card style={{ flex: 1 }}>
                        {selectedItem ? (
                            <>
                                <div className="flex items-center justify-between mb-4">
                                    <Title level={4}>
                                        {isEditing ? (
                                            <Input
                                                value={editedItem?.name}
                                                onChange={e => handleChange("name", e.target.value)}
                                            />
                                        ) : (
                                            `${selectedItem.code} – ${selectedItem.name}`
                                        )}
                                    </Title>

                                    <Space>
                                        <Button
                                            type="text"
                                            icon={<IconWrapper Icon={Edit3} />}
                                            onClick={handleEditToggle}
                                        />

                                        <Popconfirm
                                            title={t("shiftTemplate.deleteConfirm")}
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

                                    <Descriptions.Item label={t("shiftTemplate.code")}>
                                        {isEditing ? (
                                            <Input
                                                value={editedItem?.code}
                                                onChange={e => handleChange("code", e.target.value)}
                                            />
                                        ) : selectedItem.code}
                                    </Descriptions.Item>

                                    <Descriptions.Item label={t("shiftTemplate.workingHours")}>
                                        {isEditing ? (
                                            <>
                                                <Input
                                                    value={editedItem?.startTime}
                                                    onChange={e => handleChange("startTime", e.target.value)}
                                                    style={{ marginBottom: 8 }}
                                                />
                                                <Input
                                                    value={editedItem?.endTime}
                                                    onChange={e => handleChange("endTime", e.target.value)}
                                                />
                                            </>
                                        ) : (
                                            `${selectedItem.startTime} → ${selectedItem.endTime}`
                                        )}
                                    </Descriptions.Item>

                                    <Descriptions.Item label={t("shiftTemplate.breakMinutes")}>
                                        {isEditing ? (
                                            <Input
                                                value={editedItem?.breakDurationMinutes}
                                                onChange={e =>
                                                    handleChange("breakDurationMinutes", Number(e.target.value))
                                                }
                                            />
                                        ) : selectedItem.breakDurationMinutes}
                                    </Descriptions.Item>

                                    <Descriptions.Item label={t("shiftTemplate.totalHours")}>
                                        <Tag color="blue">{t("common.hours", { count: selectedItem.totalWorkingHours })}</Tag>
                                    </Descriptions.Item>

                                    {/* <Descriptions.Item label="WorkDay">
                                        {isEditing ? (
                                            <Input
                                                value={editedItem?.workDay}
                                                onChange={e => handleChange("workDay", Number(e.target.value))}
                                            />
                                        ) : selectedItem.workDay}
                                    </Descriptions.Item> */}

                                    <Descriptions.Item label={t("common.description")}>
                                        {isEditing ? (
                                            <Input.TextArea
                                                rows={3}
                                                value={editedItem?.description}
                                                onChange={e => handleChange("description", e.target.value)}
                                            />
                                        ) : selectedItem.description}
                                    </Descriptions.Item>

                                </Descriptions>

                                {isEditing && (
                                    <div className="flex justify-end mt-4">
                                        <Button icon={<Ban size={16} />} onClick={() => setIsEditing(false)}>
                                            {t("common.cancel")}
                                        </Button>
                                        <Button
                                            type="primary"
                                            icon={<Check size={16} />}
                                            className="ml-3"
                                            onClick={handleUpdate}
                                        >
                                            {t("common.update")}
                                        </Button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <p>{t("shiftTemplate.selectHint")}</p>
                        )}
                    </Card>
                </div>
            )}

            {/* ===== Modal Add ===== */}
            <Modal
                title={t("shiftTemplate.add")}
                open={isModalOpen}
                onCancel={() => setModalOpen(false)}
                onOk={handleAdd}
                okText={t("common.add")}
                cancelText={t("common.cancel")}
            >
                <Form form={form} layout="vertical">
                    <Form.Item
                        label={t("shiftTemplate.code")}
                        name="code"
                        rules={[{ required: true, message: t("shiftTemplate.codeRequired") }]}
                    >
                        <Input />
                    </Form.Item>

                    <Form.Item
                        label={t("shiftTemplate.name")}
                        name="name"
                        rules={[{ required: true, message: t("shiftTemplate.nameRequired") }]}
                    >
                        <Input />
                    </Form.Item>

                    <Form.Item label={t("shiftTemplate.startTime")} name="startTime">
                        <Input placeholder="HH:mm:ss" />
                    </Form.Item>

                    <Form.Item label={t("shiftTemplate.endTime")} name="endTime">
                        <Input placeholder="HH:mm:ss" />
                    </Form.Item>

                    <Form.Item label={t("shiftTemplate.breakMinutes")} name="breakDurationMinutes">
                        <Input />
                    </Form.Item>

                    {/* <Form.Item label="WorkDay" name="workDay">
                        <Input />
                    </Form.Item> */}

                    <Form.Item label={t("common.description")} name="description">
                        <Input.TextArea rows={3} />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};
