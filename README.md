# 🏙️ Community Hero AI – Autonomous Civic Intelligence Platform

**Community Hero AI** is an advanced, full-stack, autonomous civic intelligence and multi-agent operations platform. Built using **TypeScript, React, Vite, and Express**, it leverages state-of-the-art Generative AI models (via the `@google/genai` SDK) to automate reports, verification, spatial routing, and predictive dispatching for municipal management and civic engagement.

The application features a modern dark-mode aesthetic alongside a **high-contrast light-mode accessibility mode** complying with strict contrast guidelines, complete with dynamic SVG maps and simulation telemetry logging.

---

## 🚀 Key Features & Multi-Agent Architecture

The platform operates on a multi-agent backend orchestrating distinct civic workflows:

1. **Verification Agent**  
   Automatically parses incoming visual/textual complaints, cross-references nearby issues to detect and prevent duplicate reporting, and georeferences location information.

2. **Prioritization Agent**  
   Triages reported issues dynamically using weight metrics, calculating priority scores using community density, proximity to high-transit locations (such as schools, hospitals, or transit centers), and hazard severity.

3. **Prediction Agent**  
   Generates predictive reports on civic trends, dispatch frequencies, and future municipal maintenance demands.
   * *API Limit Resiliency*: Includes a high-fidelity local fallback analytics database to handle Gemini API rate limits (`RESOURCE_EXHAUSTED` / `429`) elegantly, ensuring uninterrupted dashboard reporting.

4. **Routing Agent**  
   Computes optimal travel paths for city maintenance crews using a geometric TSP (Traveling Salesperson Problem) solver, plotting live routes starting from the central municipal depot.

5. **AIA Civic Chat Assistants (Citizen Assistant & Officer Copilot)**  
   Features separate LLM-driven generative personas to answer citizen complaints or provide action proposals to municipal officers, operating with smart local fallbacks during API limit restrictions.

---

## 🎨 Design & Accessibility

* **Cosmic Slate Aesthetics**: Dark-mode user interface utilizing soft grays, bright emerald accents, and elegant layout typography.
* **High-Contrast Light Theme**: A single-click accessibility mode accessible via the top nav header. It swaps styles to high-contrast colors (meeting WCAG compliance) with highly visible borders, strong form controls, and adapted SVG maps.
* **Interactive Civic Map**: Visualizes issues, priority nodes, depot locations, and route optimizations dynamically.

---

## 🛠️ Tech Stack

* **Client-side**: React (v18), Tailwind CSS, Lucide Icons, Vite.
* **Server-side**: Express, Node.js (TypeScript via `tsx`), and bundling via `esbuild`.
* **AI Core**: `@google/genai` TypeScript SDK.

---

## ⚙️ Setup and Installation

### 1. Prerequisites
Ensure you have **Node.js (v18 or newer)** and **npm** installed on your system.

### 2. Clone the Repository
```bash
git clone <your-github-repo-url>
cd community-hero-ai
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Environment Variables Setup
Copy the example environment file and define your Google Gemini API Key:
```bash
cp .env.example .env
```
Open `.env` and configure your credentials:
```env
GEMINI_API_KEY="your_actual_gemini_api_key_here"
APP_URL="http://localhost:3000"
```

### 5. Running the Application

#### Development Mode
Run both the frontend and backend concurrently with hot-reloading:
```bash
npm run dev
```
The app will bind to: **`http://localhost:3000`**

#### Production Build & Execution
Compile the React frontend assets and bundle the Express server into optimized standalone code:
```bash
npm run build
npm start
```

---

## 📂 Project Structure

```
├── .env.example          # Environment variables template
├── .gitignore            # Git exclusion rules
├── package.json          # Dependency and script definitions
├── server.ts             # Full-stack custom Express server
├── server/
│   ├── agents.ts         # Multi-agent systems (Verification, Routing, etc.)
│   └── db.ts             # In-memory database with fallback municipal datasets
├── src/
│   ├── App.tsx           # Primary client-side application layout & route controller
│   ├── index.css         # Tailwind configurations & High-Contrast overrides
│   ├── main.tsx          # Client-side entry point
│   ├── types.ts          # Shared TypeScript models and interfaces
│   └── components/       # Reusable React UI components
│       ├── Logo.tsx             # Dynamic, high-resolution vector emblem
│       ├── CitizenView.tsx      # Public reporting dashboard and portal
│       ├── OfficerDashboard.tsx # Civic administrator operations command deck
│       ├── MapView.tsx          # Custom live interactive SVG GIS map
│       └── AgentStatusPanel.tsx # Municipal system logs and agent telemetry console
```

---

## 🎓 Summary of Recent Updates
* **Robust API Safeguards**: Intercepted Gemini quota/limit exhausts, retrofitting local high-fidelity predictive models so the interface remains fully operational during rate limiting.
* **Premium Branded Assets**: Replaced legacy default visual wrappers with a hand-designed dynamic, high-resolution vector brand emblem (`Logo.tsx`) mirroring premium civic software aesthetics.
* **Comprehensive Accessibility Mode**: Engineered a high-contrast theme toggled via the navbar to dynamically re-theme map features, layouts, form controls, and typography ratios for all users.
