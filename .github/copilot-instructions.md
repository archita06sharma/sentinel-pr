# Project: SentinelPR — AST-Aware GitHub Pull Request Auditor

## Core Purpose
SentinelPR is an event-driven full-stack AI system that reviews GitHub Pull Requests without sending the entire repository to an LLM. Instead, it uses Abstract Syntax Tree (AST) dependency slicing to trace which untouched files call or depend on the functions modified in a PR, bundles only that minimal context slice, and uses an LLM with strict JSON output to catch cross-file breaking changes, logic bugs, and security flaws.

## Tech Stack
- Backend: Node.js (ES Modules), Express.js, MongoDB (Mongoose), BullMQ + Upstash Redis
- Code Analysis: `@babel/parser` and `@babel/traverse` (for JS/TS AST dependency graph extraction)
- AI Inference: `@google/genai` (Gemini API with structured JSON schema)
- Frontend: React (Vite), Tailwind CSS, React Flow (for dependency blast-radius visualization)

## Learning & Coding Rules for Copilot
- I am building this project step-by-step to learn deeply for 4th-year placement interviews.
- Always explain the "why" and architectural trade-offs briefly before writing code.
- Keep functions small, modular, and readable—avoid overly clever one-liners.
- Never generate more than 1–2 files at a time unless explicitly requested.
- When I ask for help on a module, give me the step-by-step mental model first, then clean code.