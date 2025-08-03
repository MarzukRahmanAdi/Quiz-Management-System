import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { Card, Button, Result, Typography, Table, Tag, Space } from "antd";
import { doc, getDoc, collection, query, where, getDocs } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../contexts/AuthContext";
import ProtectedRoute from "../components/ProtectedRoute";

const { Title, Text } = Typography;

interface QuizData {
  title: string;
  creatorId: string;
}

interface StudentResult {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  score: number;
  totalQuestions: number;
  submittedAt: any;
}

export default function TeacherQuizResults() {
  const [quiz, setQuiz] = useState<QuizData | null>(null);
  const [results, setResults] = useState<StudentResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { quizId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (quizId && user) {
      fetchQuizAndResults();
    }
  }, [quizId, user]);

  const fetchQuizAndResults = async () => {
    if (!quizId || !user) return;
    
    try {
      setLoading(true);
      
      const quizDocRef = doc(db, "quizzes", quizId);
      const quizDocSnap = await getDoc(quizDocRef);
      
      if (!quizDocSnap.exists()) {
        setError("Quiz not found");
        return;
      }
      
      const quizData = quizDocSnap.data() as QuizData;
      
      if (quizData.creatorId !== user.uid) {
        setError("You don't have permission to view these results");
        return;
      }
      
      setQuiz({
        title: quizData.title,
        creatorId: quizData.creatorId
      });
      
      try {
        const resultsQuery = query(
          collection(db, "results"),
          where("quizId", "==", quizId)
        );
        
        const resultsSnapshot = await getDocs(resultsQuery);
        
        const resultsWithStudentData: StudentResult[] = [];
        
        for (const resultDoc of resultsSnapshot.docs) {
          const resultData = resultDoc.data();
          
          const studentDocRef = doc(db, "users", resultData.studentId);
          const studentDocSnap = await getDoc(studentDocRef);
          
          let studentName = "Unknown Student";
          let studentEmail = "Unknown Email";
          
          if (studentDocSnap.exists()) {
            const studentData = studentDocSnap.data();
            studentName = studentData.name || "Unknown Student";
            studentEmail = studentData.email || "Unknown Email";
          }
          
          resultsWithStudentData.push({
            id: resultDoc.id,
            studentId: resultData.studentId,
            studentName,
            studentEmail,
            score: resultData.score,
            totalQuestions: resultData.totalQuestions,
            submittedAt: resultData.submittedAt
          });
        }
        
        setResults(resultsWithStudentData);
      } catch (queryError: any) {
        console.error("Error fetching results:", queryError);
        if (queryError.code === 'failed-precondition') {
          setError("The results are not available yet. This may be due to a required database index that needs to be created.");
        } else {
          setError("Failed to fetch quiz results.");
        }
        return;
      }
    } catch (error) {
      console.error("Error fetching quiz:", error);
      setError("Failed to fetch quiz");
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: "Student Name",
      dataIndex: "studentName",
      key: "studentName",
    },
    {
      title: "Email",
      dataIndex: "studentEmail",
      key: "studentEmail",
    },
    {
      title: "Score",
      dataIndex: "score",
      key: "score",
      render: (score: number, record: StudentResult) => (
        <span>{score} / {record.totalQuestions}</span>
      ),
    },
    {
      title: "Percentage",
      key: "percentage",
      render: (_: any, record: StudentResult) => {
        const percentage = Math.round((record.score / record.totalQuestions) * 100);
        return (
          <Tag color={percentage >= 70 ? "green" : "red"}>
            {percentage}%
          </Tag>
        );
      },
    },
    {
      title: "Status",
      key: "status",
      render: (_: any, record: StudentResult) => {
        const percentage = (record.score / record.totalQuestions) * 100;
        return (
          <Tag color={percentage >= 70 ? "success" : "error"}>
            {percentage >= 70 ? "Passed" : "Failed"}
          </Tag>
        );
      },
    },
  ];

  if (loading) {
    return (
      <ProtectedRoute requiredRole="teacher">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      </ProtectedRoute>
    );
  }

  if (error) {
    return (
      <ProtectedRoute requiredRole="teacher">
        <div className="py-8 max-w-2xl mx-auto">
          <Result
            status="error"
            title="Error Loading Results"
            subTitle={error}
            extra={
              <Button type="primary" onClick={() => navigate("/teacher-dashboard")}>
                Go to Dashboard
              </Button>
            }
          />
        </div>
      </ProtectedRoute>
    );
  }

  if (!quiz) {
    return (
      <ProtectedRoute requiredRole="teacher">
        <div className="py-8 max-w-2xl mx-auto">
          <Result
            status="404"
            title="Quiz Not Found"
            subTitle="The quiz could not be found."
            extra={
              <Button type="primary" onClick={() => navigate("/teacher-dashboard")}>
                Go to Dashboard
              </Button>
            }
          />
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute requiredRole="teacher">
      <div className="py-8 max-w-6xl mx-auto">
        <Card className="shadow-lg mb-6">
          <div className="flex justify-between items-center mb-6">
            <div>
              <Title level={2} className="mb-2">{quiz.title} - Results</Title>
              <Text type="secondary">Results from students who took this quiz</Text>
            </div>
            <Button onClick={() => navigate("/teacher-dashboard")}>
              Back to Dashboard
            </Button>
          </div>
          
          <div className="mb-6">
            <Text className="block mb-2">Total Students: {results.length}</Text>
            {results.length > 0 && (
              <Text className="block">
                Average Score: {Math.round(results.reduce((sum, result) => sum + (result.score / result.totalQuestions) * 100, 0) / results.length)}%
              </Text>
            )}
          </div>
          
          {results.length === 0 ? (
            <div className="text-center py-12">
              <Title level={4}>No results yet</Title>
              <Text type="secondary">No students have taken this quiz yet.</Text>
            </div>
          ) : (
            <Table 
              dataSource={results} 
              columns={columns} 
              rowKey="id" 
              pagination={{ pageSize: 10 }}
            />
          )}
        </Card>
      </div>
    </ProtectedRoute>
  );
}
