import { useTranslation } from "react-i18next";
import React, { useState } from "react";
import { Card, Select, Button, Space } from "antd";
import { useEmployeeStore } from "src/stores/useEmployeeStore";
import { useDepartmentStore } from "src/stores/useDepartmentStore";
import { usePositionStore } from "src/stores/usePositionStore";

export const EmployeeFilterPage = () => {
    const { t } = useTranslation();
    const { meta, fetchFilteredEmployees, setFilters, fetchEmployees } = useEmployeeStore();
    const { departments } = useDepartmentStore();
    const { positions } = usePositionStore();

    const [filters, setLocalFilters] = useState({
        gender: "",
        status: "",
        departmentId: "",
        positionId: "",
    });

    const handleApply = async () => {
        await fetchFilteredEmployees!(filters, 1, meta?.pageSize || 1000);
        setFilters(filters);
    };

    const handleReset = () => {
        setLocalFilters({
            gender: "",
            status: "",
            departmentId: "",
            positionId: "",
        });
        setFilters({});
        fetchEmployees!(1, 10);
    };

    return (
        <Card
            title={t("employee.filterTitle")}
            style={{
                width: "20vw",
                marginLeft: "16px",
                // height: "85vh",
                borderLeft: "1px solid var(--border-default)",
                overflowY: "auto",
                transition: "0.3s ease",
            }}
        >
            <Space direction="vertical" style={{ width: "100%" }} size="middle">
                <div>
                    <label>{t("employee.gender")}</label>
                    <Select
                        style={{ width: "100%" }}
                        value={filters.gender}
                        placeholder={t("employee.selectGender")}
                        onChange={(value) =>
                            setLocalFilters((prev) => ({ ...prev, gender: value }))
                        }
                    >
                        <Select.Option value="">{t("common.all")}</Select.Option>
                        <Select.Option value="1">{t("employee.male")}</Select.Option>
                        <Select.Option value="0">{t("employee.female")}</Select.Option>
                        <Select.Option value="2">{t("employee.other")}</Select.Option>
                    </Select>
                </div>

                <div>
                    <label>{t("common.status")}</label>
                    <Select
                        style={{ width: "100%" }}
                        value={filters.status}
                        placeholder={t("employee.selectStatus")}
                        onChange={(value) =>
                            setLocalFilters((prev) => ({ ...prev, status: value }))
                        }
                    >
                        <Select.Option value="">{t("common.all")}</Select.Option>
                        <Select.Option value="0">{t("employee.working")}</Select.Option>
                        <Select.Option value="1">{t("employee.resigned")}</Select.Option>
                    </Select>
                </div>

                <div>
                    <label>{t("employee.departmentShort")}</label>
                    <Select
                        style={{ width: "100%" }}
                        value={filters.departmentId}
                        placeholder={t("employee.selectDepartment")}
                        onChange={(value) =>
                            setLocalFilters((prev) => ({ ...prev, departmentId: value }))
                        }
                        options={departments.map((d) => ({
                            label: d.name,
                            value: d.id,
                        }))}
                    />
                </div>

                <div>
                    <label>{t("employee.positionTitle")}</label>
                    <Select
                        style={{ width: "100%" }}
                        value={filters.positionId}
                        placeholder={t("employee.selectPosition")}
                        onChange={(value) =>
                            setLocalFilters((prev) => ({ ...prev, positionId: value }))
                        }
                        options={positions.map((p) => ({
                            label: p.name,
                            value: p.id,
                        }))}
                    />
                </div>

                <Space style={{ justifyContent: "space-between", width: "100%" }}>
                    <Button onClick={handleReset}>{t("common.reset")}</Button>
                    <Button type="primary" onClick={handleApply}>
                        {t("common.apply")}
                    </Button>
                </Space>
            </Space>
        </Card>
    );
};
