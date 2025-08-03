#  Quiz Management System

A dynamic and user-friendly Quiz Management System built with React Remix, Firebase, Ant Design, and Tailwind CSS.

## Features

- **User Authentication**: Separate flows for teachers and students
- **Teacher Dashboard**: Create, manage, and share quizzes
- **Quiz Creation**: Create quizzes with multiple-choice questions
- **Student Experience**: Take quizzes and view results
- **Responsive Design**: Works on all device sizes

## Technologies Used

- **Frontend Framework**: React Remix
- **Routing**: React Router v7
- **Backend and Database**: Firebase (Firestore and Authentication)
- **UI Framework**: Ant Design
- **Styling**: Tailwind CSS

## Getting Started

### Prerequisites

- Node.js (v20 or higher)
- pnpm
- Firebase account

### Installation

1. Clone the repository
2. Install dependencies:
   ```
   pnpm install
   ```
3. Configure Firebase:
   - Create a Firebase project at [https://console.firebase.google.com/](https://console.firebase.google.com/)
   - Enable Authentication (Email/Password) and Firestore
   - Update the Firebase configuration in `app/lib/firebase.ts` with your project credentials

### Running the Application

```
pnpm dev
```

The application will be available at [http://localhost:5173](http://localhost:5173)

## Application Structure

- `/app/components`: Reusable UI components
- `/app/contexts`: Context providers (Authentication)
- `/app/lib`: Utility functions and Firebase configuration
- `/app/routes`: Application routes and pages

## Usage

### For Teachers

1. Sign up as a teacher
2. Create quizzes from the dashboard
3. Share quiz links with students
4. View quiz results

### For Students

1. Sign up as a student
2. Access quizzes via shared links
3. Take quizzes and view results

## License

Just a random university project 🏃‍♂️
