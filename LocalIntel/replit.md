# Overview

AI Document Assistant is a desktop application built with Electron that processes and queries documents using AI. The application allows users to upload documents (PDF, DOCX, images), extract text content, store documents in a local database, and perform intelligent queries using a vector database for retrieval-augmented generation (RAG). The system integrates with local AI models through Ollama and uses ChromaDB for semantic search capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 19 with Vite as the build tool
- **Styling**: TailwindCSS with custom component classes and typography plugins
- **UI Components**: Custom components built with TailwindCSS, Font Awesome icons
- **State Management**: React hooks for local state management
- **File Processing**: Client-side document processing with specialized libraries

## Backend Architecture
- **Desktop Framework**: Electron with main process, renderer process, and preload script architecture
- **IPC Communication**: Secure communication between frontend and backend using contextBridge and ipcRenderer
- **Database Layer**: SQLite database for document metadata storage with sqlite3 driver
- **File System**: Local file operations handled in the main process for security

## Data Storage Solutions
- **Primary Database**: SQLite for document metadata including filename, filepath, content, file type, upload date, file size, and processing status
- **Vector Database**: ChromaDB for semantic search and document embeddings storage
- **File Storage**: Local file system with documents stored in user data directory
- **Database Location**: User data directory managed by Electron (`app.getPath('userData')`)

## Document Processing Pipeline
- **PDF Processing**: PDF.js library for text extraction from PDF documents
- **Word Document Processing**: Mammoth.js for DOCX text extraction
- **Image Processing**: Tesseract.js for OCR text extraction from images (JPG, JPEG, PNG)
- **Text Chunking**: Intelligent text splitting for vector storage with overlap for context preservation

## AI Integration Architecture
- **Local AI**: Ollama integration for running language models locally
- **Vector Search**: ChromaDB for semantic similarity search and retrieval
- **RAG Implementation**: Retrieval-Augmented Generation combining vector search with AI responses
- **Query Processing**: Context preparation from relevant documents for AI prompting

## Security Architecture
- **Electron Security**: Context isolation enabled, node integration disabled
- **File Access**: Controlled file operations through IPC with preload script
- **Local Processing**: All AI and document processing happens locally for privacy

# External Dependencies

## Core Runtime Dependencies
- **Electron**: Desktop application framework for cross-platform deployment
- **React & React DOM**: Frontend UI library and rendering
- **SQLite3**: Local database engine for document metadata storage
- **Vite**: Development server and build tool for frontend assets

## Document Processing Libraries
- **PDF.js (pdfjs-dist)**: PDF text extraction and parsing
- **Mammoth**: Microsoft Word document (.docx) text extraction
- **Tesseract.js**: Optical Character Recognition for image text extraction

## AI and Vector Database Services
- **ChromaDB**: Vector database for document embeddings and semantic search
- **Ollama**: Local AI model inference (expected to run on localhost:11434)

## UI and Styling
- **TailwindCSS**: Utility-first CSS framework with forms and typography plugins
- **Font Awesome**: Icon library for UI components
- **Google Fonts (Inter)**: Typography font family

## Build and Development Tools
- **Electron Builder**: Application packaging and distribution for Windows, macOS, and Linux
- **PostCSS & Autoprefixer**: CSS processing and vendor prefixing
- **Vite React Plugin**: React integration with Vite build system

## External Service Requirements
- **ChromaDB Server**: Must be running on localhost:8000 for vector operations
- **Ollama Service**: Must be running on localhost:11434 for AI model inference
- **Local File System**: User data directory access for document and database storage