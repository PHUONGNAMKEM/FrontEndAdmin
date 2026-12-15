import { useTranslation } from "react-i18next";
import React, { useEffect, useState } from "react";
import {
    Table,
    Space,
    Button,
    Input,
    Card,
    Descriptions,
    List,
    Typography,
    message,
    Dropdown,
    Popconfirm,
    Modal,
    Form,
    notification,
    DatePicker,
    Avatar,
    Select,
    Radio,
    Tag,
} from "antd";
import {
    SearchOutlined,
    EditOutlined,
    DeleteOutlined,
    PlusOutlined,
    EllipsisOutlined,
} from "@ant-design/icons";
import { AlignJustify, PanelLeft, Check, Ban, ListEnd, Edit3 } from "lucide-react";
import { Link, useOutletContext, useSearchParams } from "react-router-dom";
import { HeaderOutletContextType } from "src/types/layout/HeaderOutletContextType";
import { useContractStore } from "src/stores/useContractStore";
import { Contract } from "src/types/contract/Contract";
import dayjs from "dayjs";
import { useEmployeeStore } from "src/stores/useEmployeeStore";
import ContractAdd from "./ContractAdd/ContractAdd";
import { IconWrapper } from "@components/customsIconLucide/IconWrapper";

const { Title } = Typography;

export const ContractPage = () => {
    const { t } = useTranslation();
    const [viewMode, setViewMode] = useState<"list" | "detail">("list");
    const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editedContract, setEditedContract] = useState<Contract | null>(null);


    const {
        contracts,
        meta,
        fetchContract,
        addContract,
        updateContract,
        deleteContract,
        isModalOpen,
        setModalOpen,
    } = useContractStore();

    const { employees, fetchEmployees, meta: metaEmployee } = useEmployeeStore();


    const [searchParams, setSearchParams] = useSearchParams();
    const currentPage = parseInt(searchParams.get("current") || "1");
    const currentSize = parseInt(searchParams.get("pageSize") || "10");

    // Fetch data
    useEffect(() => {
        fetchContract(currentPage, currentSize);
        fetchEmployees(undefined, metaEmployee?.total);
    }, [currentPage, currentSize]);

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
                    {t("contract.total")} <span>{meta?.total || 0}</span>
                </h2>
            </div>
        );
        return () => setHeaderContent(null);
    }, [setHeaderContent, meta?.total, t]);

    // ==================== CRUD ====================



    const handleEditToggle = () => {
        setIsEditing(!isEditing);
        if (selectedContract) setEditedContract({ ...selectedContract });
    };

    const handleChange = (field: keyof Contract, value: any) => {
        setEditedContract((prev) => (prev ? { ...prev, [field]: value } : prev));
    };

    const handleCancel = () => {
        setIsEditing(!isEditing);
    }

    const handleUpdate = async () => {
        if (!editedContract || !selectedContract) return;

        const changedFields: Partial<Contract> = {};
        Object.entries(editedContract).forEach(([key, newValue]) => {
            const oldValue = selectedContract[key as keyof Contract];
            if (newValue !== oldValue && newValue !== undefined) {
                changedFields[key as keyof Contract] = newValue as any;
            }
        });

        if (Object.keys(changedFields).length === 0) {
            message.info(t("common.noChanges"));
            return;
        }

        try {
            await updateContract!(selectedContract.id!, changedFields);
            notification.success({ message: t("contract.updateSuccess") });
            setSelectedContract((prev) => (prev ? { ...prev, ...changedFields } : prev));
            setIsEditing(false);
            fetchContract(currentPage, currentSize);
        } catch (err: any) {
            console.error("Update contract failed:", err);
            notification.error({
                message: t("contract.updateFailed"),
                description: err?.message || t("common.tryAgain"),
            });
        }
    };

    const confirmDelete = async () => {
        if (!selectedContract?.id) return;
        try {
            await deleteContract!(selectedContract.id);
            notification.success({ message: t("contract.deleteSuccess") });
            setSelectedContract(null);
            fetchContract(currentPage, currentSize);
        } catch (err: any) {
            console.error("Delete contract failed:", err);
            notification.error({
                message: t("contract.deleteFailed"),
                description: err?.message || t("common.tryAgain"),
            });
        }
    };

    // ==================== TABLE ====================

    const columns = [
        {
            title: t("contract.code"),
            dataIndex: "contractNumber",
            key: "contractNumber",
        },
        {
            title: t("contract.title"),
            dataIndex: "title",
            key: "title",
            ellipsis: true,
        },
        {
            title: t("contract.employeeName"),
            dataIndex: "employeeName",
            key: "employeeName",
        },
        {
            title: t("contract.basicSalary"),
            dataIndex: "basicSalary",
            key: "basicSalary",
            render: (value: number) => value?.toLocaleString("vi-VN") + " đ",
        },
        {
            title: t("contract.startDate"),
            dataIndex: "startDate",
            key: "startDate",
            render: (text: string) => dayjs(text).format("DD/MM/YYYY"),
        },
        {
            title: t("contract.endDate"),
            dataIndex: "endDate",
            key: "endDate",
            render: (text: string) => dayjs(text).format("DD/MM/YYYY"),
        },
        {
            title: t("common.status"),
            dataIndex: "status",
            key: "status",
            render: (value: number) => value === 0 ? <Tag color="green">{t("contract.statusLabel.active")}</Tag> : value === 1 ? <Tag color="red">{t("contract.statusLabel.expired")}</Tag> : value === 2 ? <Tag color="volcano">{t("contract.statusLabel.terminated")}</Tag> : <Tag color="blue">{t("contract.statusLabel.draft")}</Tag>

        },
    ];

    const handleChangeItem = (item: Contract) => {
        setSelectedContract(item);
        setEditedContract(null);
        setIsEditing(false);
    };

    // Employee Options để bỏ vào option trong Select input
    const employeeOptions = employees
        .filter(
            (emp) =>
                emp.positionId === "dea0cca9-1c78-4db6-af13-367d604e10a6"
            // emp.positionId === "B93A0EEF-7E77-411D-A903-6CCFE63E9B92" ||
            // emp.positionName! === "Giám đốc điều hành" ||
            // emp.positionName! === "Phó giám đốc"
        )
        .map((emp) => ({
            value: emp.userId,
            label: emp.fullName,
            email: emp.email,
            avatarUrl: emp.avatarUrl,
        }));

    console.log(">>> check employeeOptions", employeeOptions);

    // Hàm lọc ra những nhân viên sắp hết hạn hợp đồng trong vòng 30 ngày
    const handleFilterExpire30 = () => {

    }

    const [searchText, setSearchText] = useState("");
    const handleSearch = () => {
        fetchContract(1, currentSize, searchText);
        setSearchParams({
            current: "1",
            pageSize: String(currentSize),
            q: searchText
        });
    };

    return (
        <div style={{ background: "var(--surface)", padding: 16, borderRadius: 8 }}>
            {/* ===== TOOLBAR ===== */}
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
                        placeholder={t("contract.searchPlaceholder")}
                        prefix={<SearchOutlined />}
                        style={{ width: 280, marginRight: "20px" }}
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        onPressEnter={handleSearch}
                    />
                    {/* <Radio onChange={}>Những hợp đồng sắp hết hạn trong 30 ngày</Radio> */}
                </div>

                <Space>
                    <Button
                        size="large"
                        type={viewMode === "list" ? "primary" : "default"}
                        icon={<AlignJustify size={16} />}
                        onClick={() => setViewMode("list")}
                    />
                    <Button
                        size="large"
                        type={viewMode === "detail" ? "primary" : "default"}
                        icon={<PanelLeft size={16} />}
                        onClick={() => setViewMode("detail")}
                    />
                    <Button
                        type="primary"
                        size="large"
                        icon={<PlusOutlined />}
                        onClick={() => setModalOpen(true)}
                    >
                        {t("contract.add")}
                    </Button>
                    <Dropdown
                        menu={{
                            items: [
                                { key: "1", label: <Link to="/contract/expiring">{t("contract.expiringIn30")}</Link> },
                                // { key: "2", label: "Xuất Excel" },
                                // { key: "3", label: "Báo cáo" },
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
                    dataSource={contracts}
                    rowKey="id"
                    pagination={{
                        current: meta?.current || 1,
                        pageSize: meta?.pageSize || 10,
                        total: meta?.total || 0,
                        onChange: handlePageChange,
                    }}
                    onRow={(record) => ({
                        onClick: () => {
                            setSelectedContract(record);
                            setViewMode("detail");
                        },
                    })}
                />
            ) : (
                <div style={{ display: "flex", gap: 16 }}>
                    {/* DANH SÁCH BÊN TRÁI */}
                    <Card
                        style={{ flex: "1 0 5%", minWidth: 320 }}
                        bodyStyle={{ padding: 8 }}
                    >
                        <List
                            dataSource={contracts}
                            renderItem={(item: Contract) => (
                                <List.Item
                                    onClick={() => handleChangeItem(item)}
                                    style={{
                                        cursor: "pointer",
                                        background:
                                            selectedContract?.id === item.id
                                                ? "var(--surface-selected)"
                                                : "transparent",
                                        borderRadius: 6,
                                        padding: 8,
                                    }}
                                >
                                    <div>
                                        <div style={{ fontWeight: 600 }}>
                                            {item.contractNumber}
                                        </div>
                                        <div
                                            style={{
                                                fontSize: 12,
                                                color: "#888",
                                            }}
                                        >
                                            {item.employeeName}
                                        </div>
                                    </div>
                                </List.Item>
                            )}
                        />
                    </Card>

                    {/* CHI TIẾT BÊN PHẢI */}
                    <Card style={{ flex: 1 }}>
                        {selectedContract ? (
                            <>
                                <div className="flex items-center justify-between mb-4">
                                    <Title level={4} style={{
                                        margin: 0, flex: 1,
                                    }}
                                    >
                                        {isEditing ? (
                                            <Input
                                                value={editedContract?.title}
                                                onChange={(e) =>
                                                    handleChange(
                                                        "title",
                                                        e.target.value
                                                    )
                                                }
                                            />
                                        ) : <div
                                            style={{
                                                display: "-webkit-box",
                                                WebkitLineClamp: 2,
                                                WebkitBoxOrient: "vertical",
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                                whiteSpace: "normal",
                                            }}
                                        >
                                            {selectedContract.title}
                                        </div>}
                                    </Title>
                                    <Space>
                                        <Button
                                            type="text"
                                            icon={<IconWrapper Icon={Edit3} />}
                                            onClick={handleEditToggle}
                                        />
                                        <Popconfirm
                                            title={t("contract.deleteTitle")}
                                            description={t("contract.terminateConfirm")}
                                            onConfirm={confirmDelete}
                                        >
                                            <Button
                                                danger
                                                iconPosition="end"
                                                icon={<DeleteOutlined />}
                                            >
                                                {t("contract.terminate")}
                                            </Button>
                                        </Popconfirm>
                                    </Space>
                                </div>

                                <Descriptions bordered column={1} size="middle">
                                    <Descriptions.Item label={t("contract.code")}>
                                        {selectedContract.contractNumber}
                                    </Descriptions.Item>

                                    <Descriptions.Item label={t("contract.contractType")}>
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
                                            // <Select
                                            //     value={editedContract?.type}
                                            //     className="w-full"
                                            //     placeholder="Chọn người đại diện"
                                            //     options={employeeOptions}
                                            //     showSearch // cho phép gõ để lọc
                                            //     optionFilterProp="label"
                                            //     filterOption={(input, option) => // input là mình gõ vô, option nào include input thì hiện ra
                                            //         (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
                                            //     }
                                            //     optionRender={(option) =>
                                            //     (
                                            //         <div className="flex items-center gap-2">
                                            //             <Avatar src={option.data.avatarUrl} />
                                            //             <div>
                                            //                 <div style={{ fontWeight: 500 }}>{option.data.label}</div>
                                            //                 <div style={{ fontSize: 12, color: "#888" }}>{option.data.email}</div>
                                            //             </div>
                                            //         </div>
                                            //     )}
                                            //     onChange={(value) => handleChange("representativeUserName", value)}
                                            // />
                                            <Select
                                                value={editedContract?.type}
                                                onChange={(value) => handleChange("type", value)}
                                                className="w-full"
                                                options={[
                                                    { value: 0, label: t("contract.type.fullTime") },
                                                    { value: 1, label: t("contract.type.partTime") },
                                                    { value: 2, label: t("contract.type.intern") },
                                                    { value: 3, label: t("contract.type.probation") },
                                                    { value: 4, label: t("contract.type.fixedTerm") },
                                                    { value: 5, label: t("contract.type.seasonal") },
                                                ]}
                                            />
                                        ) : (
                                            selectedContract.type === 0 ? t("contract.type.fullTime") : selectedContract.type === 1 ? t("contract.type.partTime") : selectedContract.type === 2 ? t("contract.type.intern") : selectedContract.type === 3 ? t("contract.type.probation") : selectedContract.type === 4 ? t("contract.type.fixedTerm") : t("contract.type.seasonal")
                                        )}
                                    </Descriptions.Item>

                                    <Descriptions.Item label={t("contract.employeeName")}>
                                        {isEditing ? (
                                            <Input
                                                value={editedContract?.employeeName}
                                                onChange={(e) =>
                                                    handleChange(
                                                        "employeeName",
                                                        e.target.value
                                                    )
                                                }
                                            />
                                        ) : (
                                            selectedContract.employeeName
                                        )}
                                    </Descriptions.Item>

                                    <Descriptions.Item label={t("contract.signedDate")}>
                                        {/* {isEditing ? (
                                            <DatePicker
                                                value={dayjs(
                                                    editedContract?.signedDate
                                                )}
                                                onChange={(date) =>
                                                    handleChange(
                                                        "signedDate",
                                                        date?.toISOString()
                                                    )
                                                }
                                                format="DD/MM/YYYY"
                                            />
                                        ) : (
                                            dayjs(
                                                selectedContract.signedDate
                                            ).format("DD/MM/YYYY")
                                        )} */}
                                        {dayjs(selectedContract.signedDate).format("DD/MM/YYYY")}
                                    </Descriptions.Item>

                                    <Descriptions.Item label={t("contract.startDate")}>
                                        {dayjs(selectedContract.startDate).format("DD/MM/YYYY")}
                                    </Descriptions.Item>

                                    <Descriptions.Item label={t("contract.endDate")}>
                                        {isEditing ? (
                                            <DatePicker
                                                value={dayjs(editedContract?.endDate)}
                                                onChange={(date) =>
                                                    handleChange("endDate", date ? date.format("YYYY-MM-DD") : dayjs().add(1, "day").format("YYYY-MM-DD")) // nếu không điền thì lấy
                                                }
                                                format="DD/MM/YYYY"
                                            />
                                        ) : (
                                            dayjs(selectedContract.endDate).format("DD/MM/YYYY")
                                        )}
                                    </Descriptions.Item>

                                    <Descriptions.Item label={t("contract.basicSalary")}>
                                        {/* {selectedContract.basicSalary.toLocaleString(
                                            "vi-VN"
                                        )}{" "}
                                        đ */}
                                        {isEditing ? (
                                            <Select
                                                className="w-full"
                                                placeholder={t("contract.selectBasicSalary")}
                                                options={[1000000, 5000000, 10000000, 15000000, 20000000, 25000000, 30000000].map((num) => ({
                                                    value: num,
                                                    label: `${num.toLocaleString("vi-VN")} đ`,
                                                }))}
                                                value={editedContract?.basicSalary}
                                                onChange={(value) => handleChange("basicSalary", value)}
                                                showSearch // cho phép gõ để lọc
                                                optionFilterProp="label"
                                                filterOption={(input, option) => // input là mình gõ vô, option nào include input thì hiện ra
                                                    (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
                                                }
                                            />
                                        ) : (
                                            selectedContract.basicSalary || "—"
                                        )}
                                    </Descriptions.Item>

                                    <Descriptions.Item label={t("contract.representative")}>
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
                                                value={editedContract?.representativeId}
                                                className="w-full"
                                                placeholder={t("contract.selectRepresentative")}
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
                                                onChange={(value) => handleChange("representativeId", value)}
                                            />
                                        ) : (
                                            // selectedContract.representativeUserName || "—"
                                            employeeOptions.find(e => e.value === selectedContract.representativeId)?.label
                                            || "—"
                                        )}
                                    </Descriptions.Item>

                                    <Descriptions.Item label={t("common.note")}>
                                        {isEditing ? (
                                            <Input.TextArea
                                                value={editedContract?.notes}
                                                onChange={(e) =>
                                                    handleChange(
                                                        "notes",
                                                        e.target.value
                                                    )
                                                }
                                                rows={3}
                                            />
                                        ) : (
                                            selectedContract.notes
                                        )}
                                    </Descriptions.Item>

                                    <Descriptions.Item label={t("common.status")}>
                                        {isEditing ? (
                                            // <Input.TextArea
                                            //     value={editedContract?.status}
                                            //     onChange={(e) =>
                                            //         handleChange(
                                            //             "notes",
                                            //             e.target.value
                                            //         )
                                            //     }
                                            //     rows={3}
                                            // />
                                            <Select
                                                value={editedContract?.status}
                                                onChange={(value) => handleChange("status", value)}
                                                style={{ width: "100%" }}
                                            >
                                                <Select.Option value={0}>{t("contract.statusLabel.activeLong")}</Select.Option>
                                                <Select.Option value={1}>{t("contract.statusLabel.expired")}</Select.Option>
                                                <Select.Option value={2}>{t("contract.statusLabel.terminated")}</Select.Option>
                                                <Select.Option value={3}>{t("contract.statusLabel.draft")}</Select.Option>
                                            </Select>


                                        ) : (
                                            selectedContract.status === 0 ? <Tag color="green">{t("contract.statusLabel.activeLong")}</Tag> : selectedContract.status === 1 ? <Tag color="red">{t("contract.statusLabel.expired")}</Tag> : selectedContract.status === 2 ? <Tag color="volcano">{t("contract.statusLabel.terminated")}</Tag> : <Tag color="blue">{t("contract.statusLabel.draft")}</Tag>
                                        )}
                                    </Descriptions.Item>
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
                            </>
                        ) : (
                            <p>{t("contract.selectHint")}</p>
                        )}
                    </Card>
                </div>
            )}

            {/* MODAL THÊM MỚI */}
            {isModalOpen && <ContractAdd />}
        </div>
    );
};
