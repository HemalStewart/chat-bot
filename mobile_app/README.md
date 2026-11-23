# Physics AI Tutor - Flutter Mobile App

Companion mobile app for the **Sri Lankan A/L Physics AI Educational Assistant & Browser Agent**.

## Features

- **Interactive AI Chat with Model Routing**:
  - Step-by-step problem solver with formula derivation and calculation explanations.
  - Automatic intelligent routing:
    - **Sinhala**: Routed to Gemini
    - **Calculations & Derivations**: Routed to OpenAI GPT
    - **Conceptual Summaries**: Routed to Claude / OpenAI
  - Real-time token streaming with Markdown & code styling.
  - Latency and turn count tracking.
- **Multilingual Support**:
  - One-tap toggle between **English**, **සිංහල (Sinhala)**, and **தமிழ் (Tamil)**.
- **Tutor Personas**:
  - **Teacher Mode**: Lesson plans, worksheets, marking scheme alignment.
  - **Student Mode**: Patient step-by-step explanations, checks for understanding.
  - **Exam Mode**: Timed practice, grading standards, and marking scheme rubrics.
  - **Revision Mode**: Flashcards, quick quizzes, spaced repetition.
- **Physics Topics Explorer**:
  - Covers Quantum, Electromagnetism, Nuclear, Mechanics, Waves & Optics, Thermodynamics, Magnetism, Gravity, Circuits, etc.
  - Includes sample syllabus inquiries and starter questions with direct tap-to-ask shortcuts.
- **Past Papers & Marking Schemes**:
  - Explore G.C.E. A/L Physics past papers (2023, 2022, 2021).
  - Search questions by topic or keywords.
  - View official marking schemes, mark allocations, and scoring rubrics.
  - **One-tap "Ask Tutor"**: Preloads the question & marking scheme into RAG context and populates the chat draft.
- **Client-side & Server-side RAG (Retrieval-Augmented Generation)**:
  - Add syllabus notes, formulas, or custom problem sheets.
  - Token-level scoring and chunking matching the web application engine.
  - Expandable source citation badges on AI responses.
- **Offline / Cloud Hybrid**:
  - Connects to your Next.js local server (`http://localhost:3000` or `http://10.0.2.2:3000`).
  - Supports direct Google Gemini API Key and OpenAI API Key input in Settings to run completely standalone without a running server.
- **Design & Theme**:
  - Dark Mode & Light Mode support.
  - Deep glassmorphism slate styling matching the web interface.

## Getting Started

### Prerequisites

- Flutter SDK (3.27+)
- iOS Simulator (macOS / Xcode) or Android Emulator / Device

### Installation

1. Navigate to the mobile app directory:
   ```bash
   cd mobile_app
   ```

2. Get Flutter dependencies:
   ```bash
   flutter pub get
   ```

3. Run on your connected device or simulator:
   ```bash
   flutter run
   ```

### Connecting to the Local Next.js Backend

1. Start the Next.js backend in the root folder:
   ```bash
   npm run dev
   ```

2. Open the mobile app's **Settings** tab:
   - **iOS Simulator / macOS**: Use `http://localhost:3000`
   - **Android Emulator**: Use `http://10.0.2.2:3000`
   - **Physical Phone**: Use your computer's local Wi-Fi IP (e.g. `http://192.168.1.50:3000`)
3. Tap **Test Connection** to verify connection.
4. Alternatively, enter your **Gemini API Key** in Settings to run directly against the cloud without the Next.js server!
