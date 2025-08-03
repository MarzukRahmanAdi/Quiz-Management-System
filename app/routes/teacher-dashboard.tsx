import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { Card, Button, message, List, Popconfirm, Typography } from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from "@ant-design/icons";
import { collection, query, where, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../contexts/AuthContext";
import ProtectedRoute from "../components/ProtectedRoute";

const { Title, Text } = Typography;

interface Quiz {
  id: string;
  title: string;
  questionsCount: number;
  createdAt: any;
}

export default function TeacherDashboard() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchQuizzes();
    }
  }, [user]);

  const fetchQuizzes = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const q = query(collection(db, "quizzes"), where("creatorId", "==", user.uid));
      const querySnapshot = await getDocs(q);
      
      const quizzesData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        questionsCount: doc.data().questions?.length || 0
      })) as Quiz[];
      
      setQuizzes(quizzesData);
    } catch (error) {
      console.error("Error fetching quizzes:", error);
      message.error("Failed to fetch quizzes");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteQuiz = async (quizId: string) => {
    try {
      await deleteDoc(doc(db, "quizzes", quizId));
      message.success("Quiz deleted successfully");
      fetchQuizzes();
    } catch (error) {
      console.error("Error deleting quiz:", error);
      message.error("Failed to delete quiz");
    }
  };

  return (
    <ProtectedRoute requiredRole="teacher">
      <div className="py-8 min-h-[70vh]">
        <div className="flex justify-between items-center mb-8">
          <Title level={2} className="mb-0">My Quizzes</Title>
          <Link to="/create-quiz">
            <Button type="primary" icon={<PlusOutlined />} size="large">
              Create New Quiz
            </Button>
          </Link>
        </div>
        
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : quizzes.length === 0 ? (
          <Card className="text-center py-12">
            <Title level={4}>No quizzes yet</Title>
            <Text type="secondary" className="mb-4 block">Create your first quiz to get started</Text>
            <Link to="/create-quiz">
              <Button type="primary" size="large">
                Create Your First Quiz
              </Button>
            </Link>
          </Card>
        ) : (
          <List
            grid={{ gutter: 16, xs: 1, sm: 2, md: 2, lg: 3, xl: 3, xxl: 4 }}
            dataSource={quizzes}
            renderItem={quiz => (
              <List.Item>
                <Card 
                  className="w-full hover:shadow-lg transition-shadow"
                  actions={[
                    <Link to={`/edit-quiz/${quiz.id}`} key="edit">
                      <EditOutlined /> Edit
                    </Link>,
                    <Link to={`/results/teacher/${quiz.id}`} key="results">
                      <EyeOutlined /> Results
                    </Link>,
                    <Popconfirm
                      title="Delete quiz"
                      description="Are you sure you want to delete this quiz?"
                      onConfirm={() => handleDeleteQuiz(quiz.id)}
                      okText="Yes"
                      cancelText="No"
                      key="delete"
                    >
                      <DeleteOutlined /> Delete
                    </Popconfirm>
                  ]}
                >
                  <Card.Meta
                    title={<Text strong className="text-lg">{quiz.title}</Text>}
                    description={
                      <div className="mt-2">
                        <Text>{quiz.questionsCount} questions</Text>
                        <br />
                        <Text type="secondary" className="text-sm">
                          Shareable URL: {window.location.origin}/quiz/{quiz.id}
                        </Text>
                      </div>
                    }
                  />
                </Card>
              </List.Item>
            )}
          />
        )}
      </div>
    </ProtectedRoute>
  );
}
