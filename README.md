# SUMITSIR — AI Universal Doubt-Solving & Adaptive Learning Platform 🚀

**SUMITSIR AI** is an intelligent, grounded doubt-solving and adaptive learning web application built around a continuous learning loop:

$$\text{Explain} \longrightarrow \text{Test} \longrightarrow \text{Detect} \longrightarrow \text{Re-teach} \longrightarrow \text{Verify}$$

Designed using the **Auros Abyssal Terminal Design System** (dark teal theme, bioluminescent particle sphere visual, zero elevation drop-shadows).

---

## 🌟 Key Features

- **Universal Multi-Subject AI Engine**: Solves doubts across Physics, Chemistry, Biology, Mathematics, Social Studies, Computer Science, and General Knowledge.
- **3-Way Complexity Explanation Toggle**: Switch dynamically between **Simple**, **Standard**, and **Detailed** explanation complexity.
- **Adaptive Practice MCQs**: Auto-generates concept-specific practice questions right after doubt resolution with automated instant grading.
- **SUMITSIR Misconception Engine**: Detects recurring errors (2+ consecutive wrong practice attempts) to generate targeted micro-lessons and immediate re-test verification.
- **Student Progress Dashboard**: Real-time topic mastery analytics (0–100%) and interactive geometric knowledge mapping.

---

## 🛠️ Tech Stack

- **Frontend**: Single Page Application (HTML5, Vanilla CSS with Auros design tokens, JavaScript ES6+, HTML5 3D Particle Canvas).
- **Backend**: Node.js (`node:http`, `node:sqlite`, native `fetch`).
- **Database**: SQLite (file-based zero-setup local database).
- **AI Integration**: Google Gemini 3.6 Flash API (`generativelanguage.googleapis.com`) with OpenAI & Anthropic fallback capabilities.

---

## 🚀 Quick Setup & Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/<your-username>/SUMITSIR-AI-Learning-Platform.git
   cd SUMITSIR-AI-Learning-Platform
   ```

2. **Configure Environment Variables**:
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Add your Google Gemini / OpenAI API key inside `.env`:
   ```env
   PORT=3000
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. **Start the Application**:
   ```bash
   node server.js
   ```

4. **Open in Browser**:
   Navigate to `http://localhost:3000` in your web browser.

---

## 🔒 Security Notice

The `.env` file containing private API keys is excluded from version control via `.gitignore`. Never commit real API keys to public repositories. Use `.env.example` as a reference template.
