import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { Card, Button, Result, Typography, List, Progress } from "antd";
import { CheckCircleOutlined, CloseCircleOutlined } from "@ant-design/icons";
import { doc, getDoc, query, collection, where, orderBy, limit, getDocs } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../contexts/AuthContext";

const { Title, Text } = Typography;

interface Question {
  questionText: string;
  options: string[];
  correctAnswer: number;
}

interface QuizData {
  title: string;
  questions: Question[];
}

interface ResultData {
  score: number;
  totalQuestions: number;
  submittedAt: any;
}

export default function QuizResults() {
  const [quiz, setQuiz] = useState<QuizData | null>(null);
  const [result, setResult] = useState<ResultData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { quizId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (quizId && user) {
      fetchQuizAndResult();
    }
  }, [quizId, user]);

  const fetchQuizAndResult = async () => {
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
      setQuiz({
        title: quizData.title,
        questions: quizData.questions
      });
      
      try {
        const resultsQuery = query(
          collection(db, "results"),
          where("quizId", "==", quizId),
          where("studentId", "==", user.uid)
        );
        
        const resultsSnapshot = await getDocs(resultsQuery);
        
        if (resultsSnapshot.empty) {
          setError("No results found for this quiz. You may not have taken this quiz yet.");
          return;
        }
        
        const results = resultsSnapshot.docs.map(doc => doc.data() as ResultData);
        const mostRecentResult = results.sort((a, b) => {
          const aTime = a.submittedAt?.seconds || 0;
          const bTime = b.submittedAt?.seconds || 0;
          return bTime - aTime;
        })[0];
        
        setResult({
          score: mostRecentResult.score,
          totalQuestions: mostRecentResult.totalQuestions,
          submittedAt: mostRecentResult.submittedAt
        });
      } catch (queryError: any) {
        console.error("Error fetching results:", queryError);
        if (queryError.code === 'failed-precondition') {
          setError("The results are not available yet. This may be due to a required database index that needs to be created.");
        } else {
          setError("Failed to fetch quiz results. You may not have taken this quiz yet.");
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

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-8 max-w-2xl mx-auto">
        <Result
          status="error"
          title="Error Loading Results"
          subTitle={error}
          extra={
            <Button type="primary" onClick={() => navigate("/")}>
              Go Home
            </Button>
          }
        />
      </div>
    );
  }

  if (!quiz || !result) {
    return (
      <div className="py-8 max-w-2xl mx-auto">
        <Result
          status="404"
          title="Results Not Found"
          subTitle="The results for this quiz could not be found."
          extra={
            <Button type="primary" onClick={() => navigate("/")}>
              Go Home
            </Button>
          }
        />
      </div>
    );
  }

  const scorePercentage = (result.score / result.totalQuestions) * 100;
  const passed = scorePercentage >= 70;

  return (
    <div className="py-8 max-w-4xl mx-auto">
      <Card className="shadow-lg mb-6">
        <div className="text-center mb-6">
          <Title level={2} className="mb-2">{quiz.title} - Results</Title>
          <Text type="secondary">Your quiz results</Text>
        </div>
        
        <div className="text-center mb-8">
          <div className="inline-block p-6 bg-gray-50 rounded-full mb-4">
            <Title level={1} className="mb-0">{result.score}<Text type="secondary">/{result.totalQuestions}</Text></Title>
          </div>
          <Text className="block text-lg mb-4">{passed ? "Congratulations! You passed the quiz." : "You didn't pass this time. Keep studying!"}</Text>
          <Progress 
            percent={Math.round(scorePercentage)} 
            status={passed ? "success" : "exception"}
            strokeColor={passed ? "#52c41a" : "#ff4d4f"}
            className="max-w-md mx-auto"
          />
        </div>
      </Card>
      
      <Card title={<Title level={4} className="mb-0">Detailed Results</Title>} className="shadow-lg">
        <List
          itemLayout="vertical"
          dataSource={quiz.questions}
          renderItem={(question, index) => {
            const userAnswer = -1;
            const isCorrect = index < result.score;
            
            return (
              <List.Item>
                <div className="mb-4">
                  <div className="flex items-start mb-2">
                    <Text strong className="mr-2">{index + 1}.</Text>
                    <Text>{question.questionText}</Text>
                  </div>
                  
                  <div className="ml-6 mb-3">
                    {question.options.map((option, optionIndex) => (
                      <div 
                        key={optionIndex} 
                        className={`p-2 mb-1 rounded ${question.correctAnswer === optionIndex 
                          ? "bg-green-100 border border-green-300" 
                          : ""}`}
                      >
                        <Text strong>{String.fromCharCode(65 + optionIndex)}. </Text>
                        {option}
                        {question.correctAnswer === optionIndex && (
                          <CheckCircleOutlined className="ml-2 text-green-600" />
                        )}
                      </div>
                    ))}
                  </div>
                  
                  <div className="ml-6">
                    <Text type="secondary">
                      <CheckCircleOutlined className="text-green-600 mr-1" />
                      Correct answer: {String.fromCharCode(65 + question.correctAnswer)}
                    </Text>
                  </div>
                </div>
              </List.Item>
            );
          }}
        />
      </Card>
      
      <div className="mt-6 text-center">
        <Button type="primary" size="large" onClick={() => navigate("/")}>
          Back to Home
        </Button>
      </div>
    </div>
  );
}
