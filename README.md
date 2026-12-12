# ViralLens Chat

An AI-powered document chat application that allows users to upload PDF documents and ask questions based on their content.

## Features

- Upload PDF documents.
- Extract text from PDF files.
- Ask questions about uploaded documents.
- Get AI-generated answers using local Ollama.
- Document-grounded responses to reduce incorrect information.
- Restore saved documents after restarting the backend.
- Persistent chat history in the browser.
- Replace the previously uploaded PDF with a new document.
- PDF file size validation (10 MB limit).

## Tech Stack

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS

### Backend
- Node.js
- Express.js
- Multer
- pdf-parse
- CORS

### AI Integration
- Ollama
- Qwen 2.5 (3B)

## Project Structure

```text
virallens-chat/
├── frontend/
│   ├── app/
│   ├── components/
│   ├── lib/
│   └── package.json
├── backend/
│   ├── src/
│   │   └── server.js
│   ├── data/
│   │   └── document.json
│   └── package.json
├── postman/
└── README.md
```

## Prerequisites

- Node.js
- npm
- Ollama

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd virallens-chat
```

### 2. Install frontend dependencies

```bash
cd frontend
npm install
```

### 3. Install backend dependencies

Open another terminal:

```bash
cd backend
npm install
```

### 4. Set up Ollama

Install Ollama and download the model:

```bash
ollama pull qwen2.5:3b
```

Make sure Ollama is running locally.

### 5. Start the backend

From the backend folder:

```bash
npm run dev
```

Backend URL:

`http://localhost:5000`

### 6. Start the frontend

From the frontend folder:

```bash
npm run dev
```

Frontend URL:

`http://localhost:3000`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Backend health check |
| GET | `/api/documents/status` | Check saved document status |
| POST | `/api/documents/upload` | Upload and extract PDF text |
| POST | `/api/chat` | Ask questions about the uploaded document |

## AI Model

The application uses the locally running Ollama model:

`qwen2.5:3b`

Ollama API:

`http://localhost:11434/api/chat`

No paid OpenAI API key is required for the local Ollama workflow.

## Important Notes

- Only PDF files are supported.
- Maximum upload size is 10 MB.
- The latest successfully uploaded document replaces the previous document.
- Extracted document text is stored in the backend data folder.
- Chat history is stored in browser local storage.

## Future Improvements

- Support multiple PDF documents.
- Improve document search and retrieval.
- Add user authentication.
- Improve chat interface and document management.

## Author

Developed as a Full Stack AI-powered document chat project.
