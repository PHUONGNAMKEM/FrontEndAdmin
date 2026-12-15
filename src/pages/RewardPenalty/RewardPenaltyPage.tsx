import { useTranslation } from "react-i18next";
import React, { useEffect, useState } from "react";
import {
    Table, Space, Button, Input, Card, Descriptions, List, Typography, message, Dropdown, Pagination, Popconfirm, Modal, Form,
    notification, Select
} from "antd";
import { SearchOutlined, EllipsisOutlined } from "@ant-design/icons";
import { IconWrapper } from "@components/customsIconLucide/IconWrapper";
import { AlignJustify, PanelLeft, Check, CirclePlus, Edit3, Trash, Search, Ban } from "lucide-react";
import { useSearchParams, useOutletContext } from "react-router-dom";
import { useRewardPenaltyStore } from "src/stores/useRewardPenaltyStore";
import { HeaderOutletContextType } from "src/types/layout/HeaderOutletContextType";
import { RewardPenalty } from "src/types/rewardPenalty/RequardPenalty";
import { render } from "react-dom";

const { Title } = Typography;

export const RewardPenaltyPage = () => {
    const { t } = useTranslation();
    const [viewMode, setViewMode] = useState<"list" | "detail">("list");
    const [selectedItem, setSelectedItem] = useState<RewardPenalty | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editedItem, setEditedItem] = useState<RewardPenalty | null>(null);
    const [form] = Form.useForm();
    const [modalType, setModalType] = useState<number | null>(null); // 0: reward, 1: penalty để lọc enum thưởng phạt

    const { rewardPenalties, meta, fetchRewardPenalty, filterRewardPenalty, addRewardPenalty, updateRewardPenalty, deleteRewardPenalty, isModalOpen, setModalOpen } = useRewardPenaltyStore();

    const [searchParams, setSearchParams] = useSearchParams();
    const currentPage = parseInt(searchParams.get("current") || "1");
    const currentSize = parseInt(searchParams.get("pageSize") || "10");

    useEffect(() => {
        fetchRewardPenalty(currentPage, currentSize);
    }, [currentPage, currentSize]);

    const handlePageChange = (current: number, pageSize: number) => {
        setSearchParams({
            current: current.toString(),
            pageSize: pageSize.toString(),
        });
    };

    const { setHeaderContent } = useOutletContext<HeaderOutletContextType>();
    useEffect(() => {
        setHeaderContent(
            <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-[var(--text-color)]">
                    {t("rewardPenalty.typesTotal")} <span>{meta?.total || 0}</span>
                </h2>
            </div>
        );
        return () => setHeaderContent(null);
    }, [setHeaderContent, meta?.total, t]);

    const handleEditToggle = () => {
        setIsEditing(!isEditing);
        if (selectedItem) setEditedItem({ ...selectedItem });
    };

    const handleChange = (field: keyof RewardPenalty, value: any) => {
        setEditedItem((prev) => (prev ? { ...prev, [field]: value } : prev));
    };

    const handleCancel = () => setIsEditing(false);

    // Cập nhật RequardPenalty
    const handleUpdate = async () => {
        if (!editedItem || !selectedItem) return;

        const changedFields: Partial<RewardPenalty> = {};
        Object.entries(editedItem).forEach(([key, newValue]) => {
            const oldValue = selectedItem[key as keyof RewardPenalty];
            if (newValue !== oldValue && newValue !== undefined) {
                changedFields[key as keyof RewardPenalty] = newValue as any;
            }
        });

        if (Object.keys(changedFields).length === 0) {
            message.info(t("common.noChanges"));
            return;
        }

        try {
            await updateRewardPenalty!(selectedItem.id!, changedFields);
            notification.success({ message: t("common.updateSuccess") });
            setSelectedItem((prev) => (prev ? { ...prev, ...changedFields } : prev));
            setIsEditing(false);
            fetchRewardPenalty(currentPage, currentSize);
        } catch (err) {
            notification.error({ message: t("common.updateFailed"), description: (err as any)?.message });
        }
    };

    // Xóa RequardPenalty
    const confirmDelete = async () => {
        if (!selectedItem?.id) return;
        try {
            await deleteRewardPenalty!(selectedItem.id);
            notification.success({ message: t("common.deleteSuccess") });
            setSelectedItem(null);
            fetchRewardPenalty(currentPage, currentSize);
        } catch (err) {
            notification.error({ message: t("common.deleteFailed"), description: (err as any)?.message });
        }
    };

    // Thêm RequardPenalty
    const handleAdd = async () => {
        try {
            const values = await form.validateFields();
            await addRewardPenalty!({
                ...values,
                level: Number(values.level),
            });
            notification.success({ message: t("common.createSuccess") });
            setModalOpen(false);
            form.resetFields();
            fetchRewardPenalty(currentPage, currentSize);
        } catch (err) {
            notification.error({ message: t("common.createFailedNew"), description: (err as any)?.message });
        }
    };

    const columns = [
        { title: t("common.name"), dataIndex: "name", key: "name" },
        { title: t("common.type"), dataIndex: "type", key: "type", render: (v: string) => v === "reward" ? t("rewardPenalty.kind.reward") : t("rewardPenalty.kind.penalty") },
        { title: t("rewardPenalty.levelShort"), dataIndex: "level", key: "level", render: (l: string) => l === "low" ? t("rewardPenalty.level.low") : l === "medium" ? t("rewardPenalty.level.medium") : t("rewardPenalty.level.high") },
        {
            title: t("rewardPenalty.formLabel"), dataIndex: "form", key: "form", render: (f: string) =>
                f === "verbal_warning" ? t("rewardPenalty.form.verbal") : f === "written_warning" ? t("rewardPenalty.form.written") : f === "fine" ? t("rewardPenalty.form.fine") : f === "suspension" ? t("rewardPenalty.form.suspension") : f === "bonus" ? t("rewardPenalty.form.bonus") : t("rewardPenalty.form.promotion")
        },
        { title: t("common.amount"), dataIndex: "defaultAmount", key: "defaultAmount" },
    ];

    const handleChangeItem = (item: RewardPenalty) => {
        setSelectedItem(item);
        setIsEditing(false);
    };

    const [searchText, setSearchText] = useState("");
    const handleSearch = () => {
        fetchRewardPenalty(1, currentSize, searchText);
        setSearchParams({
            current: "1",
            pageSize: String(currentSize),
            q: searchText
        });
    };

    useEffect(() => {
        if (isModalOpen) {
            form.resetFields();
            setModalType(null);
        }
    }, [isModalOpen, form]);

    const allFormOptions = [
        { value: "verbal_warning", label: t("rewardPenalty.form.verbal") },
        { value: "written_warning", label: t("rewardPenalty.form.written") },
        { value: "fine", label: t("rewardPenalty.form.fine") },
        { value: "suspension", label: t("rewardPenalty.form.suspension") },
        { value: "bonus", label: t("rewardPenalty.form.bonus") },
        { value: "promotion", label: t("rewardPenalty.form.promotion") },
    ];

    const penaltyFormOptions = allFormOptions.slice(0, 4); // 4 cái đầu cho thửn
    const rewardFormOptions = allFormOptions.slice(4);    // 2 cái cuối cho phạt

    const formOptions =
        modalType === 0
            ? rewardFormOptions   // Thưởng
            : modalType === 1
                ? penaltyFormOptions // Phạt
                : allFormOptions;    // chưa chọn gì thì show hết

    return (
        <div style={{ background: "var(--surface)", padding: 16, borderRadius: 8 }}>
            {/* ===== TOOLBAR ===== */}
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
                <div className="flex items-center">
                    <Input
                        placeholder={t("common.searchShort")}
                        prefix={<IconWrapper Icon={Search} />}
                        style={{ width: 320, marginRight: "16px" }}
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        onPressEnter={handleSearch}
                    />
                    <Select
                        size="large"
                        defaultValue={0}
                        style={{ width: 100 }}
                        onChange={(value) => filterRewardPenalty(1, 10, value)}
                        options={[
                            { value: 0, label: t("rewardPenalty.kind.reward") },
                            { value: 1, label: t("rewardPenalty.kind.penalty") },
                            { value: 2, label: t("common.all") },
                        ]}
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
                        {t("common.addNew")}
                    </Button>
                    <Dropdown menu={{ items: [{ key: "1", label: t("common.option1") }] }}>
                        <Button size="large" icon={<EllipsisOutlined />} />
                    </Dropdown>
                </Space>
            </div>

            {/* ===== VIEW ===== */}
            {viewMode === "list" ? (
                <Table
                    columns={columns}
                    dataSource={rewardPenalties}
                    rowKey="id"
                    pagination={{
                        current: meta?.current || 1,
                        pageSize: meta?.pageSize || 10,
                        total: meta?.total || 0,
                        onChange: handlePageChange,
                    }}
                    onRow={(record) => ({
                        onClick: () => {
                            setSelectedItem(record);
                            setViewMode("detail");
                        },
                    })}
                />
            ) : (
                <div style={{ display: "flex", gap: 16 }}>
                    <Card style={{ flex: "1 0 25%", minWidth: 320 }} bodyStyle={{ padding: 8 }}>
                        <List
                            dataSource={rewardPenalties}
                            renderItem={(item) => (
                                <List.Item
                                    onClick={() => handleChangeItem(item)}
                                    style={{
                                        cursor: "pointer",
                                        background: selectedItem?.id === item.id ? "var(--surface-selected)" : "transparent",
                                        borderRadius: 6,
                                        padding: 8,
                                    }}
                                >
                                    <div>
                                        <div style={{ fontWeight: 600 }}>{item.name}</div>
                                        <div style={{ fontSize: 12, color: "#888" }}>{item.type === "reward" ? t("rewardPenalty.kind.reward") : t("rewardPenalty.kind.penalty")}</div>
                                    </div>
                                </List.Item>
                            )}
                        />
                    </Card>

                    <Card style={{ flex: 1 }}>
                        {selectedItem ? (
                            <>
                                <div className="flex items-center justify-between mb-4">
                                    <Title level={4} style={{ margin: 0 }}>
                                        {isEditing ? (
                                            <Input value={editedItem?.name} onChange={(e) => handleChange("name", e.target.value)} />
                                        ) : (
                                            selectedItem.name
                                        )}
                                    </Title>
                                    <Space>
                                        <Button type="text" icon={<IconWrapper Icon={Edit3} />} onClick={handleEditToggle} />
                                        <Popconfirm title={t("rewardPenalty.deleteItemConfirm")} onConfirm={confirmDelete}>
                                            <Button danger icon={<IconWrapper Icon={Trash} color="#ff4d4f" />}>{t("common.delete")}</Button>
                                        </Popconfirm>
                                    </Space>
                                </div>

                                <Descriptions bordered column={1}>
                                    <Descriptions.Item label={t("common.type")}>
                                        {isEditing ? (
                                            <Select
                                                className="w-full"
                                                value={editedItem?.type}
                                                onChange={(v) => handleChange("type", v)}
                                                options={[
                                                    { value: "reward", label: t("rewardPenalty.kind.reward") },
                                                    { value: "penalty", label: t("rewardPenalty.kind.penalty") },
                                                ]}
                                            />
                                        ) : (
                                            selectedItem.type === "reward" ? t("rewardPenalty.kind.reward") : t("rewardPenalty.kind.penalty")
                                        )}
                                    </Descriptions.Item>

                                    <Descriptions.Item label={t("rewardPenalty.levelLabel")}>
                                        {isEditing ? (
                                            <Select
                                                className="w-full"
                                                value={editedItem?.level}
                                                onChange={(v) => handleChange("level", v)}
                                                options={[
                                                    { value: 0, label: t("rewardPenalty.level.low") },
                                                    { value: 1, label: t("rewardPenalty.level.medium") },
                                                    { value: 2, label: t("rewardPenalty.level.high") },
                                                ]}
                                            />
                                        ) : (
                                            selectedItem.level
                                        )}
                                    </Descriptions.Item>

                                    <Descriptions.Item label={t("rewardPenalty.formLabel")}>
                                        {isEditing ? (
                                            <>
                                                {/* <Input value={editedItem?.form} onChange={(e) => handleChange("form", e.target.value)} /> */}
                                                <Select
                                                    className="w-full"
                                                    value={editedItem?.form === "verbal_warning" ? t("rewardPenalty.form.verbal") : editedItem?.form === "written_warning" ? t("rewardPenalty.form.written") : editedItem?.form === "fine" ? t("rewardPenalty.form.fine") : editedItem?.form === "suspension" ? t("rewardPenalty.form.suspension") : editedItem?.form === "bonus" ? t("rewardPenalty.form.bonus") : t("rewardPenalty.form.promotion")}
                                                    onChange={(v) => handleChange("form", v)}
                                                    options={[
                                                        { value: 0, label: t("rewardPenalty.form.verbal") },
                                                        { value: 1, label: t("rewardPenalty.form.written") },
                                                        { value: 2, label: t("rewardPenalty.form.fine") },
                                                        { value: 3, label: t("rewardPenalty.form.suspension") },
                                                        { value: 4, label: t("rewardPenalty.form.bonus") },
                                                        { value: 5, label: t("rewardPenalty.form.promotion") },
                                                    ]}
                                                />
                                            </>
                                        ) : (
                                            selectedItem.form ?? selectedItem.form === "verbal_warning" ? t("rewardPenalty.form.verbal") : selectedItem.form === "written_warning" ? t("rewardPenalty.form.written") : selectedItem.form === "fine" ? t("rewardPenalty.form.fine") : selectedItem.form === "suspension" ? t("rewardPenalty.form.suspension") : selectedItem.form === "bonus" ? t("rewardPenalty.form.bonus") : t("rewardPenalty.form.promotion")
                                        )}
                                    </Descriptions.Item>

                                    <Descriptions.Item label={t("rewardPenalty.defaultAmount")}>
                                        {isEditing ? (
                                            <>
                                                {/* <Input type="number" value={editedItem?.defaultAmount} onChange={(e) => handleChange("defaultAmount", Number(e.target.value))} /> */}
                                                <Select
                                                    className="w-full"
                                                    placeholder={t("rewardPenalty.selectAmount")}
                                                    options={[1000000, 5000000, 10000000, 15000000, 20000000, 25000000, 30000000].map((num) => ({
                                                        value: num,
                                                        label: `${num.toLocaleString("vi-VN")} đ`,
                                                    }))}
                                                    value={editedItem?.defaultAmount}
                                                    onChange={(value) => handleChange("defaultAmount", value)}
                                                    showSearch // cho phép gõ để lọc
                                                    optionFilterProp="label"
                                                    filterOption={(input, option) => // input là mình gõ vô, option nào include input thì hiện ra
                                                        (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
                                                    }
                                                />
                                            </>
                                        ) : (
                                            selectedItem.defaultAmount
                                        )}
                                    </Descriptions.Item>

                                    <Descriptions.Item label={t("common.description")}>
                                        {isEditing ? (
                                            <Input.TextArea rows={3} value={editedItem?.description} onChange={(e) => handleChange("description", e.target.value)} />
                                        ) : (
                                            selectedItem.description
                                        )}
                                    </Descriptions.Item>
                                </Descriptions>

                                {isEditing && (
                                    <div className="flex justify-end mt-4">
                                        <Button type="default" icon={<Ban size={16} />} onClick={handleCancel}>{t("common.cancel")}</Button>
                                        <Button className="ml-4" type="primary" icon={<Check size={16} />} onClick={handleUpdate}>{t("common.update")}</Button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <p>{t("rewardPenalty.selectHint")}</p>
                        )}
                    </Card>
                </div>
            )}

            {/* MODAL THÊM MỚI */}
            <Modal
                title={t("rewardPenalty.addTypeTitle")}
                open={isModalOpen}
                onCancel={() => setModalOpen(false)}
                onOk={handleAdd}
                okText={t("common.add")}
                cancelText={t("common.cancel")}
            >
                <Form form={form} layout="vertical">
                    <Form.Item label={t("common.name")} name="name" rules={[{ required: true, message: t("common.nameRequired") }]}>
                        <Input />
                    </Form.Item>
                    <Form.Item label={t("common.type")} name="type" rules={[{ required: true, message: t("rewardPenalty.typeRequired") }]}>
                        <Select
                            allowClear
                            options={[
                                { value: 0, label: t("rewardPenalty.kind.reward") },
                                { value: 1, label: t("rewardPenalty.kind.penalty") },
                            ]}
                            onChange={(value) => {
                                setModalType(value);
                                form.setFieldsValue({ form: undefined });
                            }}
                        />
                    </Form.Item>
                    <Form.Item label={t("rewardPenalty.levelLabel")} name="level" rules={[{ required: true }]}>
                        <Select
                            allowClear
                            options={[
                                { value: 0, label: t("rewardPenalty.level.low") },
                                { value: 1, label: t("rewardPenalty.level.medium") },
                                { value: 2, label: t("rewardPenalty.level.high") },
                            ]}
                        />
                    </Form.Item>
                    <Form.Item label={t("rewardPenalty.formLabel")} name="form">
                        {/* <Input /> */}
                        <Select
                            allowClear
                            className="w-full"
                            options={formOptions}
                        />
                    </Form.Item>
                    <Form.Item label={t("rewardPenalty.defaultAmount")} name="defaultAmount">
                        {/* <Input type="number" /> */}
                        <Select
                            allowClear
                            className="w-full"
                            placeholder={t("rewardPenalty.selectAmount")}
                            options={[1000000, 5000000, 10000000, 15000000, 20000000, 25000000, 30000000].map((num) => ({
                                value: num,
                                label: `${num.toLocaleString("vi-VN")} đ`,
                            }))}
                            showSearch // cho phép gõ để lọc
                            optionFilterProp="label"
                            filterOption={(input, option) => // input là mình gõ vô, option nào include input thì hiện ra
                                (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
                            }
                        />
                    </Form.Item>
                    <Form.Item label={t("common.description")} name="description">
                        <Input.TextArea rows={3} />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};
