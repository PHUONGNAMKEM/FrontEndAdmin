import { useTranslation } from "react-i18next";
import React, { useState } from "react";
import { Button, Card, Form, Input, Popconfirm, Radio, Space, Typography, notification } from "antd";
import { PlusCircle, Save, ArrowLeft, Trash2 } from "lucide-react";
import { CourseQuestion } from "src/types/course/CourseQuestion";
import { useNavigate, useParams } from "react-router-dom";
import { useCourseQuestionStore } from "src/stores/course/useCourseQuestionStore";

const { Title } = Typography;

export const CourseQuestionForm = () => {
    const { t } = useTranslation();
    const { courseId } = useParams(); // /courses/:courseId/questions
    const navigate = useNavigate();
    const { addQuestion } = useCourseQuestionStore();
    const [questions, setQuestions] = useState<CourseQuestion[]>([
        {
            courseId: courseId!,
            content: "",
            a: "",
            b: "",
            c: "",
            d: "",
            correct: "A",
        },
    ]);

    // Thêm một câu hỏi mặc định -> thêm vào danh sách questions -> cho ng dùng nhập và khi bấm submit 
    const handleAddQuestion = () => {
        setQuestions([
            ...questions,
            {
                courseId: courseId!,
                content: "",
                a: "",
                b: "",
                c: "",
                d: "",
                correct: "A",
            },
        ]);
    };

    const handleChange = (index: number, field: keyof CourseQuestion, value: any) => { // keyof CourseQuestion để chỉ cho phép các field của CourseQuestion
        const newQuestions = [...questions];
        newQuestions[index][field] = value;
        setQuestions(newQuestions);
    };

    const handleSubmit = async () => {
        try {
            if (questions.length < 1) {
                notification.info({ message: t("course.q.atLeastOne"), duration: 3 });
                return;
            }
            for (const q of questions) {
                if (q.content === "") {
                    notification.info({ message: t("course.q.emptyQuestion"), duration: 3 });
                    return;
                }
                if (q.content.length < 3) {
                    notification.info({ message: t("course.q.minLength"), duration: 3 });
                    return;
                }
                if (q.a === "" || q.b === "" || q.c === "" || q.d === "") {
                    notification.info({ message: t("course.q.allAnswers"), duration: 3 });
                    return;
                }
                if (!q.content.trim()) continue;
                await addQuestion(q); // vì chưa có API tạo nhiều câu hỏi cùng lúc nên phải lặp từng câu hỏi
            }

            notification.success({ message: t("course.q.examCreated"), duration: 3 });
            navigate(-1); // quay lại trang trước đó, navigate(1) -> tiến tới 1 trang. Cứ nhớ + là tiến, - là lùi
        } catch (err: any) {
            notification.error({ message: t("course.q.createFailed"), duration: 3 });
        }
    };

    const handleRemoveQuestion = (index: number) => {
        if (questions.length <= 1) {
            notification.info({ message: t("course.q.atLeastOne") });
            return;
        }
        setQuestions(prev => prev.filter((_, i) => i !== index));
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-4">
                <Title level={3}>{t("course.createExam")}</Title>
                <Button
                    icon={<ArrowLeft size={18} />}
                    onClick={() => navigate(-1)}
                >
                    {t("common.back")}
                </Button>
            </div>

            {questions.map((q, index) => (
                <Card
                    key={index}
                    title={t("course.q.numbered", { n: index + 1 })}
                    bordered
                    className="!mb-4"
                    extra={
                        <Popconfirm
                            title={t("course.q.deleteConfirm")}
                            okText={t("common.delete")}
                            cancelText={t("common.cancel")}
                            onConfirm={() => handleRemoveQuestion(index)}
                        >
                            <Button danger type="text" icon={<Trash2 size={16} />}>
                                {t("common.delete")}
                            </Button>
                        </Popconfirm>
                    }
                >
                    <Form layout="vertical">
                        <Form.Item label={t("course.q.content")}>
                            <Input.TextArea
                                rows={2}
                                value={q.content}
                                onChange={(e) => handleChange(index, "content", e.target.value)}
                                placeholder={t("course.q.contentPlaceholder")}
                            />
                        </Form.Item>

                        <Form.Item label={t("course.q.answers")}>
                            <Space direction="vertical" className="w-full">
                                <Input
                                    placeholder={t("course.q.answerA")}
                                    value={q.a}
                                    onChange={(e) => handleChange(index, "a", e.target.value)}
                                />
                                <Input
                                    placeholder={t("course.q.answerB")}
                                    value={q.b}
                                    onChange={(e) => handleChange(index, "b", e.target.value)}
                                />
                                <Input
                                    placeholder={t("course.q.answerC")}
                                    value={q.c}
                                    onChange={(e) => handleChange(index, "c", e.target.value)}
                                />
                                <Input
                                    placeholder={t("course.q.answerD")}
                                    value={q.d}
                                    onChange={(e) => handleChange(index, "d", e.target.value)}
                                />
                            </Space>
                        </Form.Item>

                        <Form.Item label={t("course.q.correct")}>
                            <Radio.Group
                                value={q.correct}
                                onChange={(e) => handleChange(index, "correct", e.target.value)}
                            >
                                <Radio value="A">A</Radio>
                                <Radio value="B">B</Radio>
                                <Radio value="C">C</Radio>
                                <Radio value="D">D</Radio>
                            </Radio.Group>
                        </Form.Item>
                    </Form>
                </Card>
            ))}

            <Space className="mt-4">
                <Button
                    size="large"
                    icon={<PlusCircle size={18} />}
                    onClick={handleAddQuestion}
                >
                    {t("course.q.add")}
                </Button>

                <Button
                    size="large"
                    type="primary"
                    icon={<Save size={18} />}
                    onClick={handleSubmit}
                >
                    {t("course.q.saveExam")}
                </Button>
            </Space>
        </div>
    );
};
