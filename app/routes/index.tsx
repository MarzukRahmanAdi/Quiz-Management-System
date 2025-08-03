import { Link } from "react-router";

export default function Home() {
  return (
    <div className="min-h-[70vh] bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="p-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Quiz Management System</h1>
            <p className="text-gray-600 mb-8">Create and take quizzes with ease</p>
            
            <div className="space-y-4">
              <Link 
                to="/login" 
                className="w-full block bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition duration-300"
              >
                Login
              </Link>
              
              <div className="mt-6">
                <p className="text-gray-700 mb-4">Don't have an account?</p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Link 
                    to="/signup-teacher" 
                    className="bg-white border border-blue-600 text-blue-600 hover:bg-blue-50 font-bold py-2 px-4 rounded-lg transition duration-300"
                  >
                    Sign Up as Teacher
                  </Link>
                  <Link 
                    to="/signup-student" 
                    className="bg-white border border-green-600 text-green-600 hover:bg-green-50 font-bold py-2 px-4 rounded-lg transition duration-300"
                  >
                    Sign Up as Student
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
