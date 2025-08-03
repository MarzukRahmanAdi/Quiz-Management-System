import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { Card, Button, Radio, message, Typography, Result, Space } from "antd";
import { doc, getDoc, collection, addDoc, query, where, getDocs } from "firebase/firestore";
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

export default function TakeQuiz() {
  const [quiz, setQuiz] = useState<QuizData | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [score, setScore] = useState(0);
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
        setQuiz({
          title: data.title,
          questions: data.questions
        });
        
        setSelectedAnswers(new Array(data.questions.length).fill(-1));
      } else {
        setError("Quiz not found");
      }
    } catch (error) {
      console.error("Error fetching quiz:", error);
      setError("Failed to fetch quiz");
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (answerIndex: number) => {
    const newSelectedAnswers = [...selectedAnswers];
    newSelectedAnswers[currentQuestionIndex] = answerIndex;
    setSelectedAnswers(newSelectedAnswers);
  };

  const handleNext = () => {
    if (currentQuestionIndex < (quiz?.questions.length || 0) - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmit = async () => {
    if (!quiz || !user || !quizId) return;
    
    const unansweredQuestions = selectedAnswers.filter(answer => answer === -1);
    if (unansweredQuestions.length > 0) {
      message.warning(`You have ${unansweredQuestions.length} unanswered questions. Please answer all questions before submitting.`);
      return;
    }
    
    try {
      let calculatedScore = 0;
      quiz.questions.forEach((question, index) => {
        if (selectedAnswers[index] === question.correctAnswer) {
          calculatedScore++;
        }
      });
      
      setScore(calculatedScore);
      setQuizSubmitted(true);
      
      await addDoc(collection(db, "results"), {
        quizId,
        studentId: user.uid,
        score: calculatedScore,
        totalQuestions: quiz.questions.length,
        submittedAt: new Date()
      });
    } catch (error) {
      console.error("Error submitting quiz:", error);
      message.error("Failed to submit quiz");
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
      <div className="py-8 max-w-2xl mx-auto min-h-[70vh]">
        <Result
          status="error"
          title="Error Loading Quiz"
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

  if (!quiz) {
    return (
      <div className="py-8 max-w-2xl mx-auto min-h-[70vh]">
        <Result
          status="404"
          title="Quiz Not Found"
          subTitle="The quiz you're looking for doesn't exist or has been removed."
          extra={
            <Button type="primary" onClick={() => navigate("/")}>
              Go Home
            </Button>
          }
        />
      </div>
    );
  }

  if (quizSubmitted) {
    return (
      <div className="py-8 max-w-2xl mx-auto min-h-[70vh]">
        <Result
          status="success"
          title="Quiz Completed!"
          subTitle={`You scored ${score} out of ${quiz.questions.length} questions correctly.`}
          extra={
            <Button type="primary" onClick={() => navigate(`/results/${quizId}`)}>
              View Detailed Results
            </Button>
          }
        />
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;

  return (
    <div className="py-8 max-w-3xl mx-auto min-h-[70vh]">
      <Card className="shadow-lg">
        <div className="mb-6">
          <Title level={2} className="mb-2">{quiz.title}</Title>
          <div className="flex justify-between items-center">
            <Text type="secondary">Question {currentQuestionIndex + 1} of {quiz.questions.length}</Text>
            <Text type="secondary">{Math.round(progress)}% Complete</Text>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
            <div 
              className="bg-blue-600 h-2 rounded-full" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
        
        <div className="mb-8">
          <Title level={4} className="mb-4">{currentQuestion.questionText}</Title>
          <Radio.Group 
            onChange={(e) => handleAnswerSelect(e.target.value)}
            value={selectedAnswers[currentQuestionIndex]}
            className="w-full"
          >
            <Space direction="vertical" className="w-full">
              {currentQuestion.options.map((option, index) => (
                <Radio key={index} value={index} className="w-full p-3 border rounded-lg hover:bg-gray-50">
                  <Text strong>{String.fromCharCode(65 + index)}. </Text>
                  {option}
                </Radio>
              ))}
            </Space>
          </Radio.Group>
        </div>
        
        <div className="flex justify-between">
          <Button 
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
          >
            Previous
          </Button>
          
          {currentQuestionIndex < quiz.questions.length - 1 ? (
            <Button 
              type="primary" 
              onClick={handleNext}
              disabled={selectedAnswers[currentQuestionIndex] === -1}
            >
              Next
            </Button>
          ) : (
            <Button 
              type="primary" 
              onClick={handleSubmit}
            >
              Submit Quiz
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
