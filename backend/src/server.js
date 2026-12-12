
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const { PDFParse } = require("pdf-parse");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Persistent document storage
const DATA_DIR = path.join(__dirname, "../data");
const DOCUMENT_PATH = path.join(DATA_DIR, "document.json");

// PDF upload configuration
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

// Current uploaded document
let uploadedDocument = null;

// Load previously saved document
async function loadSavedDocument() {
  try {
    const savedData = await fs.promises.readFile(
      DOCUMENT_PATH,
      "utf-8"
    );

    const document = JSON.parse(savedData);

    if (
      document &&
      typeof document.fileName === "string" &&
      typeof document.text === "string"
    ) {
      uploadedDocument = document;

      console.log("Saved PDF Loaded:", document.fileName);
    }
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("Document Loading Error:", error.message);
    } else {
      console.log("No previously saved PDF found.");
    }
  }
}

// Home route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "ViralLens Backend is running!"
  });
});

// Check uploaded document status
app.get("/api/documents/status", (req, res) => {
  res.json({
    success: true,
    documentLoaded: !!uploadedDocument,
    fileName: uploadedDocument?.fileName || null,
    textLength: uploadedDocument?.text.length || 0
  });
});

// PDF Upload API
app.post(
  "/api/documents/upload",
  upload.single("pdf"),
  async (req, res) => {
    let parser;

    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: "Please select a PDF file."
        });
      }

      if (
        req.file.buffer.subarray(0, 5).toString() !== "%PDF-"
      ) {
        return res.status(400).json({
          success: false,
          error: "Invalid PDF file."
        });
      }

      parser = new PDFParse({
        data: req.file.buffer
      });

      const result = await parser.getText();

      if (!result.text || !result.text.trim()) {
        return res.status(422).json({
          success: false,
          error: "No readable text found in this PDF."
        });
      }

      const newDocument = {
        fileName: req.file.originalname,
        text: result.text.slice(0, 12000)
      };

      // Create data directory if it does not exist
      await fs.promises.mkdir(DATA_DIR, {
        recursive: true
      });

      // Save document text permanently
      await fs.promises.writeFile(
        DOCUMENT_PATH,
        JSON.stringify(newDocument, null, 2),
        "utf-8"
      );

      uploadedDocument = newDocument;

      console.log("PDF Uploaded:", uploadedDocument.fileName);
      console.log("Extracted Characters:", uploadedDocument.text.length);
      console.log("PDF Saved Successfully.");

      return res.json({
        success: true,
        message: "PDF uploaded and saved successfully.",
        fileName: uploadedDocument.fileName,
        totalPages: result.total,
        extractedCharacters: uploadedDocument.text.length
      });

    } catch (error) {
      console.error("PDF Upload Error:", error.message);

      return res.status(500).json({
        success: false,
        error: "Unable to process or save PDF."
      });

    } finally {
      if (parser) {
        await parser.destroy();
      }
    }
  }
);

// Ollama Chat API
app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: "Please provide a message."
      });
    }

    const document = uploadedDocument;

    console.log("Chat Request Received");
    console.log(
      "Document Available:",
      document ? document.fileName : "No document"
    );

    const systemPrompt = document
      ? `You are ViralLens AI, a document assistant.

Answer questions using the uploaded document.

Rules:
1. Use the uploaded document as your primary source.
2. Never invent information.
3. If information is missing, say it is not mentioned.
4. Answer clearly and in simple language.
5. If asked to count something, carefully count the relevant entries.
6. Do not ask the user to upload the document again when its content is already provided below.

Uploaded File: ${document.fileName}

DOCUMENT CONTENT:
${document.text}`
      : `You are ViralLens AI, a helpful assistant.
No document is currently uploaded.
Answer general questions helpfully.`;

    const response = await fetch(
      "http://localhost:11434/api/chat",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "qwen2.5:3b",
          messages: [
            {
              role: "system",
              content: systemPrompt
            },
            {
              role: "user",
              content: message.trim()
            }
          ],
          stream: false
        })
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Ollama Error: ${errorText}`);
    }

    const data = await response.json();

    return res.json({
      success: true,
      reply: data.message.content,
      documentUsed: document ? document.fileName : null
    });

  } catch (error) {
    console.error("Chat API Error:", error.message);

    return res.status(500).json({
      success: false,
      error: "AI response could not be generated.",
      details: error.message
    });
  }
});

// Upload error handling
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      error: err.code === "LIMIT_FILE_SIZE"
        ? "PDF must be 10 MB or smaller."
        : err.message
    });
  }

  console.error("Server Error:", err.message);

  return res.status(500).json({
    success: false,
    error: "Something went wrong."
  });
});

// Start server after loading saved document
async function startServer() {
  await loadSavedDocument();

  app.listen(PORT, () => {
    console.log("--------------------------------");
    console.log("ViralLens Backend Started");
    console.log(`Server: http://localhost:${PORT}`);
    console.log("--------------------------------");
  });
}

startServer();
