
# 🚀 NeoFlow – Project Management & Team Collaboration

NeoFlow is a full-stack project management and team collaboration platform built using the MERN stack (MongoDB, Express.js, React.js, and Node.js).

The platform helps individuals and teams organize projects, manage tasks, track progress, and streamline workflows through a modern, responsive dashboard.

---

## ✨ Features

### 🔐 Authentication & Security

- User registration and login
- Email verification using verification codes
- Forgot password and password reset
- JWT-based authentication
- Password hashing using bcrypt
- Protected routes and authentication middleware
- API rate limiting
- SMTP-based email delivery

### 📁 Project Management

- Create, update, and delete projects
- Organize projects within dedicated workspaces
- Monitor project progress
- Manage project-related tasks
- Centralized project dashboard

### ✅ Task Management

- Create, update, and delete tasks
- Task and subtask management
- Kanban-style task organization
- Task status and priority management
- Task progress tracking
- Calendar workspace

### 👥 Team Collaboration

- Team management workspace
- Team member management
- Collaborative project organization
- Centralized team dashboard

### 👤 User Profile

- Personal user profile
- Profile picture upload
- Account management
- Secure logout

### 🎨 User Interface

- Modern and responsive landing page
- Interactive dashboard
- Dedicated project, task, team, and calendar workspaces
- Reusable React components
- Loading animations and visual effects
- Client-side navigation using React Router

### 🐳 DevOps & Deployment

- Dockerized frontend and backend
- Multi-container orchestration using Docker Compose
- Nginx-based frontend serving
- MongoDB Atlas cloud database
- Environment-based configuration
- Persistent Docker storage for uploaded files

---

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| Email Service | Nodemailer, SMTP |
| File Uploads | Multer |
| API Communication | Axios, REST APIs |
| Routing | React Router |
| Security | Authentication Middleware, Rate Limiting |
| DevOps | Docker, Docker Compose, Nginx |
| Version Control | Git, GitHub |
| Deployment | Render, Vercel (planned) |

---

## 🏗️ Application Architecture

```text
                   User
                     |
                     v
              React Frontend
                     |
               REST API Calls
                     |
                     v
            Node.js / Express.js
                     |
        +------------+------------+
        |            |            |
        v            v            v
   MongoDB Atlas   JWT Auth    SMTP Service
        |                         |
        v                         v
   Data Storage             Email Verification
                            & Password Recovery
```

---

## 📂 Project Structure

```text
NeoFlow-1/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── tests/
│   ├── utils/
│   ├── uploads/
│   ├── .dockerignore
│   ├── .gitignore
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .dockerignore
│   ├── .gitignore
│   ├── Dockerfile
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
├── docker-compose.yml
└── README.md
```

---

## ⚙️ Getting Started

### Prerequisites

- Node.js 22.12 or later
- npm
- Git
- MongoDB Atlas account
- SMTP email credentials
- Docker Desktop (for containerized setup)

### 1. Clone the Repository

```bash
git clone https://github.com/priyachahal0283/NeoFlow-1.git
cd NeoFlow-1
```

---

## 🔐 Environment Variables

Create a `.env` file inside the `backend` directory.

```env
PORT=5001
NODE_ENV=development

MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your_email_address
SMTP_PASS=your_email_app_password

EMAIL_FROM="NeoFlow <your_email_address>"
```

Create a `.env` file inside the `frontend` directory.

```env
VITE_API_URL=http://localhost:5001
```

**Security Note:** Never commit `.env` files, database credentials, JWT secrets, or email passwords to GitHub.

---

## 💻 Running Locally Without Docker

### Backend Setup

Open a terminal:

```bash
cd backend
npm ci
npm start
```

Backend URL:

```text
http://localhost:5001
```

### Frontend Setup

Open another terminal from the project root:

```bash
cd frontend
npm ci
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## 🐳 Running with Docker

NeoFlow supports containerized development using Docker and Docker Compose.

The backend runs inside a Node.js container, while the frontend is built using Vite and served through Nginx.

### Backend Dockerfile

```dockerfile
FROM node:22-bookworm-slim

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

COPY . .

EXPOSE 5001

CMD ["npm", "start"]
```

### Frontend Dockerfile

```dockerfile
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

ARG VITE_API_URL=http://localhost:5001
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### Docker Compose Configuration

```yaml
services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: neoflow-backend
    restart: unless-stopped
    ports:
      - "5001:5001"
    env_file:
      - ./backend/.env
    environment:
      NODE_ENV: production
      PORT: 5001
    volumes:
      - neoflow_uploads:/app/uploads

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
      args:
        VITE_API_URL: http://localhost:5001
    container_name: neoflow-frontend
    restart: unless-stopped
    ports:
      - "5173:80"
    depends_on:
      - backend

volumes:
  neoflow_uploads:
```

### Useful Docker Commands

Validate configuration:

```bash
docker compose config --quiet
```

Build and start containers:

```bash
docker compose up --build
```

Run containers in the background:

```bash
docker compose up -d
```

Check running containers:

```bash
docker compose ps
```

View container logs:

```bash
docker compose logs -f
```

Stop containers:

```bash
docker compose down
```

### Local Application URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:5001 |

---

## 🌐 REST API

The backend provides REST APIs for authentication, project management, and task management.

| API Route | Description |
|---|---|
| `/api/auth` | Authentication and user account operations |
| `/api/projects` | Project management operations |
| `/api/tasks` | Task management operations |
| `/uploads` | Uploaded profile images |

Axios is used to communicate with the backend and attach authentication tokens to protected API requests.

---

## ☁️ Deployment

NeoFlow is designed for cloud deployment using the following services:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas
- **Email Service:** SMTP

### Deployment Status

- Docker containerization completed
- Local frontend and backend startup verified
- MongoDB Atlas connectivity verified
- SMTP connectivity verified
- Updated public deployment in progress
- End-to-end functionality testing pending

---

## 🔒 Security Practices

- JWT-based authentication
- Password hashing
- Email verification
- Protected frontend and backend routes
- API rate limiting
- Environment-based secret management
- Sensitive files excluded from version control
- Separate frontend and backend containers

---

## 🚀 Future Enhancements

- Real-time team collaboration
- In-app notifications
- Advanced project analytics
- Role-based access control
- Activity tracking
- File attachments for tasks
- AI-powered task recommendations
- Automated CI/CD pipelines

---

## 👩‍💻 Developer

**Priya Chahal**

B.Tech – Computer Science and Engineering

GitHub: [priyachahal0283](https://github.com/priyachahal0283)

---

## ⭐ Support

If you find this project useful, consider giving the repository a star on GitHub.
