# QueryNest – Doubt Solving Space
Deployed Link- https://querynest-2.onrender.com/

**QueryNest** is a web-based doubt-solving platform designed to help students ask questions, explore solutions, and learn collaboratively. It aims to provide a simple and accessible space where students can resolve academic doubts and improve their understanding.

## 1. Features and Functionality

- **User Authentication:** Login and registration interface for users.
- **Question Management:** A dedicated space to explore and manage questions.
- **Doubt Solving:** Helps students find answers and understand concepts.
- **AI-Powered Assistance:** AI-based support for answering and explaining doubts.
- **User-Friendly Interface:** Simple navigation and responsive frontend design.
- **Full-Stack Architecture:** Separate frontend and backend for better organization and scalability.

*Note: Features should be listed as completed only when they are implemented and working in the current version.*

## 2. Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Frontend build tool and development server |
| Node.js | Backend runtime |
| Express.js | Backend API development |
| MongoDB | Database |
| Mongoose | MongoDB object modeling |
| JavaScript | Application programming |
| CSS | Styling and layout |
| Git & GitHub | Version control and source code management |

## 3. Application Architecture

QueryNest follows a full-stack architecture with separate frontend and backend applications.

```text
             QueryNest
                 |
       +---------+---------+
       |                   |
    Frontend             Backend
       |                   |
   React.js             Node.js
       |                   |
      Vite              Express.js
                           |
                       Mongoose
                           |
                       MongoDB
```

**Frontend:** Handles the user interface and user interactions.

**Backend:** Handles application logic and API requests.

**Database:** MongoDB stores application data.

**AI Integration:** Provides AI-assisted doubt-solving functionality through the configured AI service.

### Project Structure

```text
QueryNest/
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── ...
│   ├── package.json
│   └── index.html
│
├── backend/
│   ├── package.json
│   └── ...
│
└── README.md
```

## 4. Setup and Installation Instructions

### Prerequisites

Install the following before running the application:

- Node.js
- npm
- MongoDB (local installation or MongoDB Atlas)
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/ChaitanyaKrishna4658/QueryNest-Doubt-solving-space.git
```

### Step 2: Navigate to the Project

```bash
cd QueryNest-Doubt-solving-space
```

### Step 3: Install Frontend Dependencies

```bash
cd frontend
npm install
```

### Step 4: Install Backend Dependencies

Open another terminal:

```bash
cd QueryNest-Doubt-solving-space/backend
npm install
```

### Step 5: Configure Environment Variables

Create a `.env` file inside the backend directory.

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_ORIGIN=http://localhost:5173
AI_API_KEY=your_ai_api_key
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_URL=http://localhost:5000
```

Replace the example values with your actual configuration. Never upload API keys or secrets to GitHub.

## 5. Instructions to Run the Application

### Start the Backend

Navigate to the backend directory and run the development command defined in its `package.json`.

For example:

```bash
npm run dev
```

### Start the Frontend

Navigate to the frontend directory and execute:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

The frontend communicates with the backend through API requests.

*Note: Ensure the commands match the scripts defined in the project's package.json files.*

## 6. Screenshots and Demonstration

Screenshots of the application can be added here to demonstrate the user interface and functionality.

### Home Page
_Add a screenshot of the QueryNest home page._

### Questions Page
_Add a screenshot of the questions section._

### Login Page
_Add a screenshot of the login interface._

### Project Demonstration

Live Project: Add your deployed application URL here.

GitHub Repository: https://github.com/ChaitanyaKrishna4658/QueryNest-Doubt-solving-space

## 7. AI Development Experience – Code0

During the development of QueryNest, Code0 was used as an AI development assistant to support the development process, improve productivity, and help solve technical challenges.

Instead of depending entirely on AI-generated code, the development process involved understanding the generated suggestions, reviewing the code, making changes, and testing the application.

### Specific Tasks Where Code0 Was Used

1. **Project Structure and Planning:** Used AI assistance to understand and organize the frontend and backend folder structure for the MERN stack application.

2. **Frontend Development:** Used Code0 to assist with developing React components, page layouts, navigation, and styling.

3. **Backend Development:** Used AI assistance to understand and implement the Node.js and Express.js backend structure and API functionality.

4. **Debugging and Error Resolution:** Used Code0 to identify coding errors, understand their causes, and explore possible solutions during development.

5. **Documentation and Deployment Support:** Used AI assistance to prepare project documentation, understand GitHub integration, and troubleshoot deployment-related issues.

### My Learning Experience

Working with Code0 helped me understand how AI development tools can support real-world software development.

It improved my understanding of:

- Full-stack application development.
- React component structure.
- Backend and frontend communication.
- Debugging and problem-solving.
- Project documentation and deployment.

**My key takeaway:** AI tools can accelerate software development, but understanding the code, validating suggestions, and testing the application are still essential.

## 8. Future Enhancements

- Improved AI-powered doubt-solving capabilities.
- Student discussion and collaboration features.
- Question categorization and search.
- User profiles and personalized learning.
- Upvoting and bookmarking useful answers.
- Improved authentication and security.

## 9. Conclusion

QueryNest aims to make learning easier by providing students with a centralized platform to ask questions and find solutions.

The project demonstrates the practical application of full-stack web development technologies and AI-assisted software development.

---

**Project:** QueryNest – Doubt Solving Space  
**Category:** Full-Stack Web Development  
**Repository:** QueryNest-Doubt-solving-space
