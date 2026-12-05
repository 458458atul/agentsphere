\# AgentSphere - Multi-Tenant AI Agent Platform



\## 🚀 Overview

AgentSphere is a full-stack SaaS platform where organizations (tenants) can create, manage, and execute AI agents securely with strict data isolation, Role-Based Access Control (RBAC), and Asli AI integration (Google Gemini).



\## 🛠️ Tech Stack

\- \*\*Frontend:\*\* Next.js 16 (App Router), Tailwind CSS, TypeScript

\- \*\*Backend:\*\* Node.js, Express.js, Prisma ORM, Zod

\- \*\*Database:\*\* PostgreSQL

\- \*\*AI Service:\*\* Python FastAPI (Gateway for Gemini)

\- \*\*DevOps:\*\* Docker, Docker Compose



\## 🔒 Key Features

1\. \*\*Multi-Tenancy:\*\* Har organization ka data alag hota hai (`tenantId`).

2\. \*\*Role-Based Access Control (RBAC):\*\* Owner, AI Builder, Auditor, Workflow Operator.

3\. \*\*AI Integration:\*\* Real-time responses from Google Gemini.

4\. \*\*Human-in-the-Loop:\*\* Agents pause for human approval on sensitive actions.

5\. \*\*Tool Registry:\*\* Secure API integrations for agents.

6\. \*\*Knowledge Base:\*\* Upload documents for AI context (RAG).



\## 🚦 Getting Started (Local)



\### Prerequisites

\- Docker \& Docker Compose

\- Node.js 20+

\- Python 3.11+



\### Steps

1\. Clone the repo:

&#x20;  ```bash

&#x20;  git clone https://github.com/458458atul/agentsphere.git

&#x20;  cd agentsphere

