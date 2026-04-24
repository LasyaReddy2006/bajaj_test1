# SRM Full Stack Engineering Challenge - Hierarchical Graph Analyzer

Welcome to my submission for the SRM Full Stack Engineering Challenge. This repository contains a full-stack application designed to parse arrays of node relationships, dynamically reconstruct hierarchical trees, detect cyclic groups, and provide statistical insights.

## Overview

The application features:
- **Express.js API**: A high-performance REST endpoint (`POST /bfhl`) that handles robust validation, graph construction using directed and undirected representations, and advanced cycle detection.
- **Dynamic Frontend UI**: A beautifully crafted, responsive Single Page Application (SPA) built with Vanilla JS and Tailwind CSS. It features glassmorphism panels, interactive UI states, and recursive DOM manipulation to cleanly render graph structures.

## Tech Stack
- **Backend:** Node.js, Express.js, CORS
- **Frontend:** HTML5, Vanilla JavaScript, Tailwind CSS (via CDN)
- **Deployment:** [Deployment Platform Name - Update Before Submission]

## Features Built
1. **Intelligent Node Parsing:** Seamlessly trims and validates `X->Y` node formats. Detects invalid entries and multiple parent edge definitions according to exact specifications.
2. **Cycle Detection Algorithms:** Leverages edge in-degree calculations on generated connected components to accurately segregate pure cyclic groups from structural trees.
3. **Optimized Deduplication:** Intelligently tracks edges using native JavaScript Sets/Maps to process thousands of entries with sub-millisecond efficiency.
4. **Interactive UI:** Users can dynamically inject test arrays or run predefined example datasets to visualize the backend processing logic beautifully.

## Setup Instructions

If you wish to run the project locally:

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/srm-bfhl-challenge.git
   cd srm-bfhl-challenge
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the server:
   ```bash
   npm start
   ```

4. Open your browser and navigate to `http://localhost:3000` to interact with the UI.

## API Documentation

### Endpoint: `POST /bfhl`
**Content-Type:** `application/json`

**Request Body Structure:**
```json
{
  "data": ["A->B", "A->C", "B->D"]
}
```

**Response Format:**
The API returns a JSON object containing the user identity, structured graph insights, duplicates, invalid entries, and numerical summaries as dictated by the challenge specification.

## Author
**Lasya**
Computer Science Undergraduate & Full-Stack Developer
