import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import { Form, Input, Button, Card, message, Space, Divider, Typography } from "antd";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../contexts/AuthContext";
import ProtectedRoute from "../components/ProtectedRoute";

const { Title } = Typography;

interface Question {
  id: number;
  questionText: string;
  options: string[];
  correctAnswer: number | null;
}

interface QuizData {
  title: string;
  questions: {
    questionText: string;
    options: string[];
    correctAnswer: number;
  }[];
}

export default function EditQuiz() {
  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { quizId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (quizId) {
      fetchQuiz();
    }
  }, [quizId]);

  const fetchQuiz = async () => {
    if (!quizId) return;
    
    try {
      setLoading(true);
      const docRef = doc(db, "quizzes", quizId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data() as QuizData;
        setTitle(data.title);
        
        const questionsWithIds = data.questions.map((q, index) => ({
          id: index,
          questionText: q.questionText,
          options: q.options,
          correctAnswer: q.correctAnswer
        }));
        
        setQuestions(questionsWithIds);
      } else {
        message.error("Quiz not found");
        navigate("/teacher-dashboard");
      }
    } catch (error) {
      console.error("Error fetching quiz:", error);
      message.error("Failed to fetch quiz");
      navigate("/teacher-dashboard");
    } finally {
      setLoading(false);
    }
  };

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        id: questions.length,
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
    if (!validateQuiz() || !quizId) return;
    
    setSaving(true);
    try {
      const quizData = {
        title,
        questions: questions.map(q => ({
          questionText: q.questionText,
          options: q.options,
          correctAnswer: q.correctAnswer
        }))
      };
      
      const docRef = doc(db, "quizzes", quizId);
      await updateDoc(docRef, quizData);
      
      message.success("Quiz updated successfully!");
      navigate("/teacher-dashboard");
    } catch (error) {
      console.error("Error updating quiz:", error);
      message.error("Failed to update quiz");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <ProtectedRoute requiredRole="teacher">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute requiredRole="teacher">
      <div className="py-8 max-w-4xl mx-auto">
        <Card title={<h2 className="text-2xl font-bold">Edit Quiz</h2>} className="shadow-lg">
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
              onClick={() => navigate("/teacher-dashboard")}
            >
              Cancel
            </Button>
            <Button 
              type="primary" 
              onClick={handleSubmit}
              loading={saving}
            >
              Save Changes
            </Button>
          </div>
        </Card>
        
        <div className="mt-8 p-4 bg-gray-50 rounded-lg">
          <Title level={4} className="mb-2">Shareable Quiz URL</Title>
          <Input 
            value={`${window.location.origin}/quiz/${quizId}`}
            readOnly
            addonAfter={
              <Button 
                type="link" 
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/quiz/${quizId}`);
                  message.success("URL copied to clipboard");
                }}
              >
                Copy
              </Button>
            }
          />
        </div>
      </div>
    </ProtectedRoute>
  );
}
