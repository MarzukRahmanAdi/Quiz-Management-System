import { useState } from "react";
import { useNavigate } from "react-router";
import { Form, Input, Button, Card, message, Space, Divider } from "antd";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import { collection, addDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../contexts/AuthContext";
import ProtectedRoute from "../components/ProtectedRoute";

interface Question {
  id: number;
  questionText: string;
  options: string[];
  correctAnswer: number | null;
}

export default function CreateQuiz() {
  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState<Question[]>([
    {
      id: Date.now(),
      questionText: "",
      options: ["", "", "", ""],
      correctAnswer: null
    }
  ]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        id: Date.now(),
        questionText: "",
        options: ["", "", "", ""],
        correctAnswer: null
      }
    ]);
  };

  const removeQuestion = (id: number) => {
    if (questions.length <= 1) {
      message.warning("A quiz must have at least one question");
      return;
    }
    setQuestions(questions.filter(q => q.id !== id));
  };

  const updateQuestionText = (id: number, text: string) => {
    setQuestions(questions.map(q => 
      q.id === id ? { ...q, questionText: text } : q
    ));
  };

  const updateOption = (questionId: number, optionIndex: number, value: string) => {
    setQuestions(questions.map(q => 
      q.id === questionId 
        ? { 
            ...q, 
            options: q.options.map((opt, idx) => 
              idx === optionIndex ? value : opt
            ) 
          } 
        : q
    ));
  };

  const setCorrectAnswer = (questionId: number, optionIndex: number) => {
    setQuestions(questions.map(q => 
      q.id === questionId ? { ...q, correctAnswer: optionIndex } : q
    ));
  };

  const validateQuiz = () => {
    if (!title.trim()) {
      message.error("Please enter a quiz title");
      return false;
    }
    
    if (questions.length === 0) {
      message.error("Please add at least one question");
      return false;
    }
    
    for (const question of questions) {
      if (!question.questionText.trim()) {
        message.error("Please enter text for all questions");
        return false;
      }
      
      for (const option of question.options) {
        if (!option.trim()) {
          message.error("Please fill in all options for all questions");
          return false;
        }
      }
      
      if (question.correctAnswer === null) {
        message.error("Please select a correct answer for all questions");
        return false;
      }
    }
    
    return true;
  };

  const handleSubmit = async () => {
    if (!validateQuiz() || !user) return;
    
    setLoading(true);
    try {
      const quizData = {
        title,
        creatorId: user.uid,
        questions: questions.map(q => ({
          questionText: q.questionText,
          options: q.options,
          correctAnswer: q.correctAnswer
        })),
        createdAt: new Date()
      };
      
      const docRef = await addDoc(collection(db, "quizzes"), quizData);
      message.success("Quiz created successfully!");
      navigate(`/edit-quiz/${docRef.id}`);
    } catch (error) {
      console.error("Error creating quiz:", error);
      message.error("Failed to create quiz");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute requiredRole="teacher">
      <div className="py-8 max-w-4xl mx-auto">
        <Card title={<h2 className="text-2xl font-bold">Create New Quiz</h2>} className="shadow-lg">
          <div className="mb-6">
            <label className="block text-lg font-medium mb-2">Quiz Title</label>
            <Input 
              size="large" 
              placeholder="Enter quiz title" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-lg"
            />
          </div>
          
          <Divider className="my-8" />
          
          <div className="space-y-8">
            {questions.map((question, index) => (
              <Card 
                key={question.id} 
                title={`Question ${index + 1}`}
                extra={
                  <Button 
                    type="text" 
                    icon={<DeleteOutlined />} 
                    onClick={() => removeQuestion(question.id)}
                    danger
                  />
                }
                className="shadow-sm"
              >
                <div className="mb-4">
                  <label className="block font-medium mb-2">Question Text</label>
                  <Input.TextArea 
                    rows={2}
                    placeholder="Enter your question" 
                    value={question.questionText}
                    onChange={(e) => updateQuestionText(question.id, e.target.value)}
                  />
                </div>
                
                <div className="mb-4">
                  <label className="block font-medium mb-2">Options</label>
                  <Space direction="vertical" className="w-full">
                    {question.options.map((option, optionIndex) => (
                      <div key={optionIndex} className="flex items-center gap-2">
                        <Button 
                          type={question.correctAnswer === optionIndex ? "primary" : "default"}
                          onClick={() => setCorrectAnswer(question.id, optionIndex)}
                          size="small"
                        >
                          {String.fromCharCode(65 + optionIndex)}
                        </Button>
                        <Input 
                          placeholder={`Option ${String.fromCharCode(65 + optionIndex)}`} 
                          value={option}
                          onChange={(e) => updateOption(question.id, optionIndex, e.target.value)}
                          className="flex-1"
                        />
                      </div>
                    ))}
                  </Space>
                </div>
                
                <div className="text-sm text-gray-600">
                  <span className="font-medium">Correct Answer:</span> {question.correctAnswer !== null 
                    ? `Option ${String.fromCharCode(65 + question.correctAnswer)}` 
                    : "Not selected"}
                </div>
              </Card>
            ))}
          </div>
          
          <div className="mt-6 flex flex-wrap gap-3">
            <Button 
              type="dashed" 
              onClick={addQuestion}
              icon={<PlusOutlined />}
            >
              Add Question
            </Button>
            
            <div className="flex-1"></div>
            
            <Button 
              onClick={() => navigate(-1)}
            >
              Cancel
            </Button>
            <Button 
              type="primary" 
              onClick={handleSubmit}
              loading={loading}
            >
              Save Quiz
            </Button>
          </div>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
