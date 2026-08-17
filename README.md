# Guarantor

> Turn conversations into clear agreements.

Guarantor is a full-stack SaaS platform designed to make agreements between clients and service providers clearer, safer, and more transparent.

Instead of relying on scattered messages and manually written contracts, Guarantor creates a structured workflow where both parties can discuss a deal, preserve the conversation, and use AI to transform the agreed terms into a formal contract.

**Status:** In Progress

**Live Demo:** [Guarantor](https://guarantor-deal.vercel.app/)

---

## Overview

Hiring a freelancer, developer, artisan, designer, or other service provider often starts with a simple conversation.

The problem is that important details can become scattered across messaging applications:

* What exactly was agreed upon?
* What is the scope of the work?
* How much will it cost?
* When should it be completed?
* What happens if requirements change?
* What are both parties actually committing to?

Guarantor aims to solve this by bringing the entire agreement process into one place.

A client creates a deal, invites the service provider, and both parties communicate inside a dedicated workspace. Once the important terms have been discussed, AI analyzes the conversation and generates a structured contract that can be reviewed, signed, and downloaded.

---

## How It Works

```text
Client
   |
   v
Create Deal
   |
   v
Invite Service Provider
   |
   v
Service Provider Joins
   |
   v
Dedicated Deal Chat
   |
   v
Discuss Scope & Terms
   |
   v
AI Analyzes Conversation
   |
   v
Contract Generated
   |
   v
Review & Sign
   |
   v
Download Agreement
```

---

## Features

### Deal Creation

Clients can initiate a deal and provide the initial context for the agreement.

### Service Provider Invitations

A service provider can be invited through a dedicated invitation link, allowing both parties to join the same deal.

### Real-Time Communication

Each deal has its own dedicated communication space where both parties can discuss:

* Project scope
* Deliverables
* Pricing
* Deadlines
* Requirements
* Responsibilities
* Other important terms

### AI-Powered Contract Generation

Guarantor uses AI to analyze the conversation between both parties and extract relevant agreement details.

The goal is to transform unstructured conversation into structured contract information.

### Contract Management

Generated contracts can be:

* Reviewed
* Edited where necessary
* Signed by the parties
* Downloaded for future reference

### Authentication and Data Management

User authentication and application data are managed using Supabase.

### Responsive Design

The application is designed to provide a consistent experience across desktop and mobile devices.

---

## Why I Built It

The original idea started with a simple question:

> What if a chat application could actually help people reach formal agreements?

Rather than building another generic messaging application, I wanted to explore how communication could become the foundation for something more useful.

That led to Guarantor.

The project combines several areas I wanted to explore further:

* Real-time communication
* AI integration
* Authentication
* Database architecture
* Contract generation
* Multi-step application workflows
* SaaS product design

---

## Tech Stack

### Frontend

* Next.js
* React
* TypeScript
* Tailwind CSS

### Backend and Database

* Supabase
* PostgreSQL
* Supabase Authentication

### Real-Time Communication

* Socket.IO

### AI

* AI-powered conversation analysis
* Automated contract generation
* Structured AI output

### Deployment

* Vercel

---

## Architecture

Guarantor is organized around the concept of a `Deal`.

```text
User
 |
 +-- Creates Deal
 |      |
 |      +-- Service Provider
 |      |
 |      +-- Deal Details
 |      |
 |      +-- Chat Messages
 |      |
 |      +-- Contract
 |
 +-- Participates in Deal
```

The deal acts as the central entity connecting communication, agreement details, and contract generation.

---

## Application Workflow

```text
+-------------------+
|    Create Deal    |
+---------+---------+
          |
          v
+------------------------+
|  Invite Service        |
|       Provider         |
+-----------+------------+
            |
            v
+------------------------+
| Provider Accepts       |
+-----------+------------+
            |
            v
+------------------------+
|    Real-Time Chat      |
+-----------+------------+
            |
            v
+------------------------+
| AI Conversation        |
|       Analysis         |
+-----------+------------+
            |
            v
+------------------------+
| Contract Generation    |
+-----------+------------+
            |
            v
+------------------------+
|     Review & Sign      |
+-----------+------------+
            |
            v
+------------------------+
|   Download Contract    |
+------------------------+
```

---

## Engineering Challenges

### 1. Turning Conversations Into Structured Data

One of the major challenges is converting natural conversations into reliable contract information.

A conversation may contain irrelevant messages, incomplete information, or ambiguous statements.

The AI workflow needs to identify relevant details such as:

* Parties involved
* Services
* Deliverables
* Payment terms
* Deadlines
* Responsibilities
* Conditions

while avoiding unnecessary conversational content.

### 2. Real-Time Deal Communication

Guarantor is not simply a global messaging application.

Messages belong to specific deals and should only be accessible to the appropriate participants.

This required designing the communication layer around deal-specific rooms and real-time events.

### 3. Designing a Multi-Step Workflow

Guarantor combines several stages:

```text
Deal
  |
  v
Invitation
  |
  v
Chat
  |
  v
AI Analysis
  |
  v
Contract
  |
  v
Review
  |
  v
Signature
```

Each stage needs to connect naturally to the next without making the process feel complicated.

### 4. Keeping the User Experience Simple

The platform deals with potentially complex information, but the interface needs to remain approachable for users who are not technical.

This influenced the design of the:

* Dashboard
* Deal pages
* Chat interface
* Contract workflow
* Navigation system

---

## What I Learned

Building Guarantor has helped me deepen my understanding of:

* Full-stack application architecture
* Real-time web applications
* Socket-based communication
* Supabase authentication
* PostgreSQL-backed application design
* AI integration
* Prompt engineering
* Structured AI output
* SaaS product workflows
* Responsive UI architecture
* Designing software around real-world problems

---

## Future Improvements

Guarantor is still under active development.

Planned improvements include:

* [ ] Improved AI contract extraction
* [ ] Contract templates
* [ ] Digital signatures
* [ ] Contract version history
* [ ] Deal status tracking
* [ ] Notifications
* [ ] Dispute-resolution workflows
* [ ] Payment integration
* [ ] More granular permissions
* [ ] Improved AI validation
* [ ] Production-grade security hardening
* [ ] Automated testing
* [ ] Comprehensive audit logs

---

## Project Structure

A simplified view of the application architecture:

```text
guarantor/
|
+-- app/
|   +-- dashboard/
|   +-- deals/
|   +-- chat/
|   +-- contracts/
|   +-- ...
|
+-- components/
|   +-- ui/
|   +-- chat/
|   +-- deals/
|   +-- contracts/
|
+-- lib/
|   +-- supabase/
|   +-- ai/
|   +-- ...
|
+-- types/
|
+-- ...
```

> The exact structure may evolve as the project continues to develop.

---

## Getting Started

### Prerequisites

Make sure you have the following installed:

* Node.js 18+
* npm, pnpm, or yarn
* A Supabase project
* Required AI API credentials

### Installation

Clone the repository:

```bash
git clone <your-repository-url>
```

Navigate into the project:

```bash
cd guarantor
```

Install dependencies:

```bash
npm install
```

### Environment Variables

Create a `.env.local` file in the root directory:

```bash
cp .env.example .env.local
```

Add the required environment variables:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

AI_API_KEY=

NEXT_PUBLIC_SOCKET_URL=
```

### Run the Development Server

```bash
npm run dev
```

Open your browser and visit:

```text
http://localhost:3000
```

---

## Security and Legal Disclaimer

Guarantor is currently an active development project and should not be considered a replacement for professional legal advice.

AI-generated contracts should always be reviewed by the relevant parties before being used for real-world agreements.

---

## Project Status

**In Progress**

Guarantor is actively being developed as both a practical SaaS product experiment and an exploration of AI-powered agreement workflows.

---

## Author

### Sylvester Samuel

Software Developer focused on building modern web applications and solving practical problems with software.

* Portfolio: [9starxportfolio.vercel.app](https://9starxportfolio.vercel.app/)
* GitHub: [Sylvester009](https://github.com/Sylvester009)

---

## License

This project is currently intended primarily as a portfolio and learning project.

License details will be added as the project approaches a production release.
