import { type RouteConfig, route, index } from "@react-router/dev/routes";

export default [
  index("routes/index.tsx"),
  route("login", "routes/login.tsx"),
  route("signup-teacher", "routes/signup-teacher.tsx"),
  route("signup-student", "routes/signup-student.tsx"),
  route("teacher-dashboard", "routes/teacher-dashboard.tsx"),
  route("create-quiz", "routes/create-quiz.tsx"),
  route("edit-quiz/:quizId", "routes/edit-quiz.$quizId.tsx"),
  route("quiz/:quizId", "routes/quiz.$quizId.tsx"),
  route("results/:quizId", "routes/results.$quizId.tsx"),
  route("results/teacher/:quizId", "routes/results.teacher.$quizId.tsx"),
] satisfies RouteConfig;
