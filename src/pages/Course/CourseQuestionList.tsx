import { useTranslation } from "react-i18next";
import React, { useEffect, useState } from "react";
import {
    Table,
    Input,
    Button,
    Space,
    Popconfirm,
    Typography,
    Card,
    Pagination,
    notification,
    Modal,
    Form,
    Radio,
} from "antd";
import { useParams, useNavigate } from "react-router-dom";
import { Search, PlusCircle, Trash2, ArrowLeft, Edit3 } from "lucide-react";
import { IconWrapper } from "@components/customsIconLucide/IconWrapper";
import { CourseQuestion } from "src/types/course/CourseQuestion";
import { useCourseQuestionStore } from "src/stores/course/useCourseQuestionStore";

const { Title } = Typography;

export const CourseQuestionList = () => {
    const { t } = useTranslation();
    const { courseId } = useParams();
    const navigate = useNavigate();
    const { questions, meta, fetchQuestions, clearQuestions, updateQuestion, deleteQuestion } = useCourseQuestionStore();
    const [searchText, setSearchText] = useState("");
    const [current, setCurrent] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingQuestion, setEditingQuestion] = useState<CourseQuestion | null>(
        null
    );
    const [form] = Form.useForm();

    useEffect(() => {
        if (courseId) fetchQuestions(courseId, current, pageSize);
        return () => clearQuestions();
    }, [courseId, current, pageSize]);

    const handleSearch = () => {
        if (courseId) fetchQuestions(courseId, 1, pageSize, searchText);
        setCurrent(1);
    };


    const handleDelete = async (id: string) => {
        try {
            await deleteQuestion(id);
            notification.success({ message: t("course.q.deleteSuccess") });
            if (courseId) fetchQuestions(courseId, current, pageSize, searchText);
        } catch (err) {
            console.error("Delete question failed:", err);
            notification.error({ message: t("course.q.deleteFailed") });
        }
    };

    // ====== SỬA CÂU HỎI ======
    const handleEdit = (record: CourseQuestion) => {
        setEditingQuestion(record);
        form.setFieldsValue(record);
        setIsEditModalOpen(true);
    };

    const handleUpdate = async () => {
        try {
            const values = await form.validateFields();
            if (!editingQuestion?.id) return;
            await updateQuestion(editingQuestion.id, values);
            notification.success({ message: t("course.q.updateSuccess") });
            setIsEditModalOpen(false);
            fetchQuestions(courseId!, current, pageSize, searchText);
        } catch (err) {
            notification.error({
                message: t("course.q.updateFailed"),
                description: (err as any)?.message || t("common.tryAgain"),
            });
        }
    };

    const columns = [
        {
            title: t("request.content"),
            dataIndex: "content",
            key: "content",
            render: (text: string) => <span>{text}</span>,
        },
        { title: "A", dataIndex: "a", key: "a" },
        { title: "B", dataIndex: "b", key: "b" },
        { title: "C", dataIndex: "c", key: "c" },
        { title: "D", dataIndex: "d", key: "d" },
        {
            title: t("course.q.correct"),
            dataIndex: "correct",
            key: "correct",
            render: (val: string) => <b style={{ color: "#1677ff" }}>{val}</b>,
        },
        {
            title: t("common.actions"),
            key: "action",
            render: (_: any, record: CourseQuestion) => (
                <Space>
                    <Button
                        icon={<IconWrapper Icon={Edit3} />}
                        type="text"
                        onClick={() => handleEdit(record)}
                    />
                    <Popconfirm
                        title={t("course.q.deleteTitle")}
                        description={t("course.q.deleteConfirmLong")}
                        onConfirm={() => handleDelete(record.id!)}
                    >
                        <Button
                            icon={<IconWrapper Icon={Trash2} color="#ff4d4f" />}
                            danger
                            type="text"
                        />
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <div>
            <div className="flex items-center justify-between mb-4">
                <Space>
                    <Button icon={<ArrowLeft size={18} />} onClick={() => navigate(-1)}>
                        {t("common.back")}
                    </Button>
                    <Title level={4} style={{ margin: 0 }}>
                        {t("course.q.listTitle")}
                    </Title>
                </Space>
                <Space>
                    <Input
                        placeholder={t("course.q.searchPlaceholder")}
                        prefix={<IconWrapper Icon={Search} />}
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        onPressEnter={handleSearch}
                        style={{ width: 300 }}
                    />
                    <Button
                        type="primary"
                        size="large"
                        icon={<IconWrapper Icon={PlusCircle} color="#fff" />}
                        onClick={() =>
                            navigate(`/courses/${courseId}/questions/create`)
                        }
                    >
                        {t("course.q.add")}
                    </Button>
                </Space>
            </div>

            <Card>
                <Table
                    columns={columns}
                    dataSource={questions}
                    rowKey="id"
                    pagination={false}
                />
                <div className="flex justify-center mt-4">
                    <Pagination
                        current={meta?.current || 1}
                        total={meta?.total || 0}
                        pageSize={meta?.pageSize || 10}
                        onChange={(page, size) => {
                            setCurrent(page);
                            setPageSize(size);
                        }}
                    />
                </div>
            </Card>

            {/* ===== Modal Sửa Câu Hỏi ===== */}
            <Modal
                title={t("course.q.editTitle")}
                open={isEditModalOpen}
                onCancel={() => setIsEditModalOpen(false)}
                onOk={handleUpdate}
                okText={t("common.saveChanges")}
                cancelText={t("common.cancel")}
                width={600}
            >
                <Form form={form} layout="vertical">
                    <Form.Item
                        label={t("course.q.content")}
                        name="content"
                        rules={[{ required: true, message: t("course.q.contentRequired") }]}
                    >
                        <Input.TextArea rows={2} maxLength={200} showCount />
                    </Form.Item>
                    <Form.Item label={t("course.q.answerA")} name="a">
                        <Input />
                    </Form.Item>
                    <Form.Item label={t("course.q.answerB")} name="b">
                        <Input />
                    </Form.Item>
                    <Form.Item label={t("course.q.answerC")} name="c">
                        <Input />
                    </Form.Item>
                    <Form.Item label={t("course.q.answerD")} name="d">
                        <Input />
                    </Form.Item>
                    <Form.Item label={t("course.q.correct")} name="correct">
                        <Radio.Group>
                            <Radio value="A">A</Radio>
                            <Radio value="B">B</Radio>
                            <Radio value="C">C</Radio>
                            <Radio value="D">D</Radio>
                        </Radio.Group>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};
