# 🚀 NeoFlow - Project Execution & Planning

A comprehensive full-stack project management application developed using the MERN stack (MongoDB, Express.js, React.js, Node.js).  
The application helps teams efficiently manage projects, tasks, collaboration, and workflow execution with a modern responsive interface.

---

# 🚀 Features

- 📌 Project Management: Create and manage multiple projects
- ✅ Task & Subtask System
- 🔐 JWT Authentication & Secure Login
- 📝 Notes & Documentation Management
- 📊 Dashboard & Analytics
- 🌙 Modern Responsive UI
- 🐳 Dockerized MERN Stack
- ☁️ Backend Deployment using Render

---

# 🏗️ Project Structure

```bash
NeoFlow/
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   ├── package.json
│   ├── Dockerfile
│   └── .env
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   └── Dockerfile
│
└── docker-compose.yml
```

---

# 🛠️ Tech Stack

## Frontend
- React.js
- Vite
- Tailwind CSS
- Axios

## Backend
- Node.js
- Express.js
- MongoDB Atlas
- JWT Authentication

## DevOps & Deployment
- Docker
- Docker Compose
- Render

---

# ⚙️ Local Setup

## Prerequisites

Install the following:

- Node.js
- Docker Desktop
- MongoDB Atlas Account
- Git

---

# 1️⃣ Clone Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_LINK
cd NeoFlow
```

---

# 2️⃣ Backend Setup

```bash
cd backend
npm install
npm start
```

Backend runs on:

```bash
http://localhost:5001
```

---

# 3️⃣ Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on:

```bash
http://localhost:5173
```

---

# 🔐 Environment Variables

Create `.env` inside backend folder:

```env
MONGO_URI=your_mongodb_atlas_connection

JWT_SECRET=your_secret_key

PORT=5001
```

---

# 🐳 Docker Commands Used

# Backend Docker

```dockerfile
FROM node:18

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 5001

CMD ["npm", "start"]
```

---

# Frontend Docker

```dockerfile
FROM node:18 AS build

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build

FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

---

# Docker Compose

```yaml
services:

  backend:
    build: ./backend
    ports:
      - "5001:5001"

  frontend:
    build: ./frontend
    ports:
      - "5173:80"

    depends_on:
      - backend
```

---

# ▶️ Docker Commands

## Build and Run Containers

```bash
docker compose up --build
```

---

## Run Containers

```bash
docker compose up
```

---

## Stop Containers

```bash
docker compose down
```

---

## Check Running Containers

```bash
docker ps
```

---

# ☁️ Deployment

Backend deployed using Render.

## Deployment Link

```bash
https://neoflow-1.onrender.com/
```
---

# 🌐 API Configuration

## Docker Environment

```javascript
http://backend:5001/api
```

## Production Environment

```javascript
https://neoflow-1.onrender.com/api
```

---

# 🏗️ Application Architecture

```bash
User
   ↓
React Frontend (5173)
   ↓ API Calls
Node/Express Backend (5001)
   ↓
MongoDB Atlas
```

---
