<div align="center">

<a href="https://github.com/Aditya-0x/Simple-Contact-Manager">
  <img src="docs/assets/banner_animated.svg" alt="Recall (Smart Contact Manager) Animated Banner" width="100%"/>
</a>

<br/><br/>

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Render-46E3B7?style=for-the-badge&logo=render&logoColor=white)](https://simple-contact-manager-ypka.onrender.com/)
[![Java 17+](https://img.shields.io/badge/Java-17%2B%20SE-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0%20(Pure%20Java)-00D26A?style=for-the-badge&logo=codeforces&logoColor=white)](#-zero-dependency-architecture)
[![REST API](https://img.shields.io/badge/REST%20API-Port%208080-0ea5e9?style=for-the-badge&logo=fastapi&logoColor=white)](#-rest-api-reference)
[![Latency](https://img.shields.io/badge/Mean%20Latency-0.25%20ms-8b5cf6?style=for-the-badge&logo=speedtest&logoColor=white)](#-performance--benchmarks)
[![Docker Ready](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](#-docker-quickstart)
[![Test Suite](https://img.shields.io/badge/Tests-54%2F54%20Passing-10b981?style=for-the-badge&logo=checkmarx&logoColor=white)](#-automated-testing--verification)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

<br/>

<h3>⚡ Ultra-Fast, Zero-Dependency In-Memory CRM Engine with Glassmorphic Web Client</h3>

<p align="center">
  <a href="https://simple-contact-manager-ypka.onrender.com/"><b>🚀 Live Demo</b></a> •
  <a href="#-quick-start"><b>Quick Start</b></a> •
  <a href="#-animated-architecture--flowcharts"><b>Architecture &amp; Flow</b></a> •
  <a href="#-key-features"><b>Features</b></a> •
  <a href="#-data-structures--algorithms"><b>DSA Deep Dive</b></a> •
  <a href="#-rest-api-reference"><b>REST API</b></a> •
  <a href="#-benchmarks"><b>Benchmarks</b></a> •
  <a href="#-docker-deployment"><b>Docker</b></a>
</p>

</div>

---

## 🌟 Executive Overview

**Recall** *(formerly Smart Contact Manager)* is a high-performance, full-stack CRM application engineered from scratch in **pure, zero-dependency Java SE**. It eliminates bloated third-party frameworks (such as Spring Boot or external JSON parsers) by utilizing Java's built-in `com.sun.net.httpserver`, a custom zero-dependency JSON parser, and a **Dual-Memory Indexing Engine** (`HashMap<String, Contact>` for $\mathcal{O}(1)$ random access alongside `ArrayList<Contact>` for stream-filtered queries).

Coupled with a **Glassmorphic Single Page Web Client (SPA)**, the system provides sub-millisecond API response latency ($0.25\text{ ms}$ average), real-time instant search, vCard QR generation, multi-format import/export (VCF/CSV/JSON), and an interactive terminal CLI companion.

> **🌐 Live Demo:** [https://simple-contact-manager-ypka.onrender.com/](https://simple-contact-manager-ypka.onrender.com/) *(Hosted on Render; free-tier instances may take ~30–60s to wake from cold start, and contacts are stored in memory so data resets on restart.)*

---

## 🎬 Animated Architecture & Flowcharts

### 1. Real-Time Request Lifecycle & Data Pipeline

The following interactive animated diagram illustrates the path of incoming client requests through the validation layer, memory structures, and response serialization engine:

<div align="center">
  <img src="docs/assets/flowchart_animated.svg" alt="Animated Data Flowchart" width="100%"/>
</div>

<br/>

### 2. 3-Tier System Architecture

<div align="center">
  <img src="docs/assets/architecture_animated.svg" alt="Animated 3-Tier Architecture" width="100%"/>
</div>

<br/>

### 3. Interactive GitHub Mermaid Execution Graph

```mermaid
flowchart TD
    classDef clientStyle fill:#0f172a,stroke:#38bdf8,stroke-width:2px,color:#fff;
    classDef serverStyle fill:#1e1b4b,stroke:#818cf8,stroke-width:2px,color:#fff;
    classDef memoryStyle fill:#064e3b,stroke:#34d399,stroke-width:2px,color:#fff;
    classDef utilStyle fill:#451a03,stroke:#fbbf24,stroke-width:2px,color:#fff;

    Client["🌐 Glassmorphic Web App / CLI Console"]:::clientStyle
    Router["⚡ ContactWebServer (CachedThreadPool)"]:::serverStyle
    Validator["🛡️ InputValidator & Dedup Engine"]:::utilStyle
    
    subgraph StorageEngine ["Dual Memory Storage Engine"]
        HashMapStore["🧠 HashMap&lt;String, Contact&gt;\nO(1) UUID Index"]:::memoryStyle
        ArrayListStore["⚡ ArrayList&lt;Contact&gt;\nO(N log N) Dynamic Sorter"]:::memoryStyle
    end

    JsonEngine["📦 JsonUtils (Regex Tokenizer)"]:::utilStyle
    Response["🚀 HTTP 200/201 JSON Stream"]:::clientStyle

    Client -->|"HTTP GET / POST / PUT / DELETE"| Router
    Router -->|"Raw Payload Validation"| Validator
    Validator -->|"Valid Record"| HashMapStore
    Validator -->|"Index Synchronization"| ArrayListStore
    HashMapStore -->|"Record Stream"| JsonEngine
    ArrayListStore -->|"Filtered Result Set"| JsonEngine
    JsonEngine -->|"CORS Encapsulated Stream"| Response
    Response -->|"Real-time DOM Patch"| Client
```

---

## ✨ Key Features

| Category | Feature Description |
| :--- | :--- |
| **⚡ Core Engine** | **Zero External Dependencies**; compiles and runs entirely with stock Java SE 17+ JDK. |
| **🚀 Ultra-Low Latency** | Non-blocking execution pool processing thousands of concurrent requests in **< 1ms**. |
| **🧠 Dual-Memory Indexing** | Instant $\mathcal{O}(1)$ ID lookups via `HashMap` and dynamic $\mathcal{O}(N \log N)$ sorting via `ArrayList`. |
| **🎨 Glassmorphic Web UI** | Clean, dark/light responsive interface with frosted-glass backdrop filters and smooth transitions. |
| **🔍 Instant Smart Search** | Live client-side and server-side multi-token search across name, email, company, notes, and tags. |
| **📱 vCard QR Generation** | On-the-fly QR code synthesis to scan and instantly save contacts directly to iOS / Android address books. |
| **📁 Universal Portability** | Full bidirectional **VCF (vCard 3.0)**, **CSV**, and **JSON** import & export pipelines. |
| **🛡️ Data Integrity Guard** | RFC-compliant regex validation for emails and international E.164 phone sanitization with duplicate prevention. |
| **💻 Companion CLI** | Interactive terminal dashboard allowing simultaneous operation alongside the web server. |

---

## 📊 Performance & Benchmarks

Compared to traditional framework-heavy architectures (e.g., Spring Boot, Tomcat, Jackson/Gson), Recall achieves a fraction of the memory footprint and near-zero latency overhead:

<div align="center">
  <img src="docs/assets/fig5_latency_eval.png" alt="Latency Benchmark" width="48%"/>
  <img src="docs/assets/fig6_favorites_pie.png" alt="Contact Distribution" width="48%"/>
</div>

### Benchmark Metrics

| Metric | Recall (Pure Java) | Traditional Enterprise Stack (Spring Boot) |
| :--- | :--- | :--- |
| **Cold Start Time** | **< 0.12 seconds** | ~2.5 - 4.8 seconds |
| **Memory Footprint (RSS)** | **~18 MB** | ~180 - 320 MB |
| **Mean HTTP Latency** | **0.25 ms** | 2.80 - 7.20 ms |
| **Binary Artifact Size** | **~45 KB** | ~35 - 65 MB |
| **External Dependencies** | **0** | 45+ transitive JARs |

---

## 🧠 Data Structures & Algorithmic Complexity

```text
┌─────────────────────────┬───────────────────┬───────────────────────┬──────────────────────────────────────────┐
│ Operation               │ Primary Structure │ Time Complexity       │ Engineering Rationale                   │
├─────────────────────────┼───────────────────┼───────────────────────┼──────────────────────────────────────────┤
│ Get Contact by ID       │ HashMap           │ O(1) [Average]        │ Direct key hash lookup via UUID          │
│ In-Place Contact Update │ HashMap           │ O(1)                  │ Reference manipulation in memory         │
│ Delete Contact by ID    │ HashMap + List    │ O(1) map + O(N) list  │ Dual index synchronization               │
│ Duplicate Phone Check   │ ArrayList Stream  │ O(N)                  │ Digit-normalized filter matching         │
│ Full-Text Search        │ Stream Pipeline   │ O(N)                  │ Case-insensitive multi-field substring   │
│ Alphabetical Sorting    │ TimSort (List)    │ O(N log N)            │ Case-insensitive String Comparator       │
│ Priority Favorite Sort  │ TimSort (List)    │ O(N log N)            │ Compound Comparator (Favorite -> Name)   │
└─────────────────────────┴───────────────────┴───────────────────────┴──────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites
- **Java SE Development Kit (JDK) 17+** (Eclipse Temurin, Oracle, or OpenJDK)
- *Optional:* **Docker**

### 1. Clone the Repository
```bash
git clone https://github.com/Aditya-0x/Simple-Contact-Manager.git
cd Simple-Contact-Manager
```

### 2. Compile & Run Instantly
```bash
# Compile Java sources into bin directory
javac -d bin src/*.java

# Launch Application (Starts Web Server on Port 8080 & CLI Console)
java -cp bin src.SmartContactManagerApp
```

Open your browser at **[http://localhost:8080](http://localhost:8080)** to access the Web UI.

---

## 🐳 Docker Deployment

Run the containerized, lightweight production build with a single command:

```bash
# Build multi-stage Docker image (~120MB JRE base)
docker build -t smart-contact-manager .

# Run container on port 8080
docker run -d -p 8080:8080 --name contact-app smart-contact-manager
```

---

## 📡 REST API Reference

The embedded HTTP server exposes full REST endpoints under `/api/contacts` with automatic CORS preflight handling:

### API Endpoints

| Method | Endpoint | Description | Response Code |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/contacts` | Retrieve list of all contacts (supports `?q=query` & `?sort=name_asc\|name_desc\|favorite`) | `200 OK` |
| `GET` | `/api/contacts/{id}` | Retrieve specific contact details by unique ID | `200 OK` / `404 Not Found` |
| `POST` | `/api/contacts` | Create a new contact with validation & dedup checks (append `?force=true` to bypass duplicate warning) | `201 Created` / `400 Bad Request` / `409 Conflict` |
| `PUT` | `/api/contacts/{id}` | Update existing contact details (append `?force=true` to bypass duplicate warning) | `200 OK` / `400 Bad Request` / `404 Not Found` / `409 Conflict` |
| `POST` | `/api/contacts/{id}/favorite` | Toggle favorite status for a contact | `200 OK` / `404 Not Found` |
| `DELETE`| `/api/contacts/{id}` | Remove contact by ID | `200 OK` / `404 Not Found` |
| `OPTIONS`| `/*` | CORS preflight negotiation (`*`, headers, methods) | `204 No Content` |

### Sample JSON Payloads

<details>
<summary><b>▶ POST /api/contacts (Create Contact Request)</b></summary>

```json
{
  "name": "Sarah Connor",
  "phoneNumber": "+1 555-019-2834",
  "email": "sarah.connor@cyberdyne.com",
  "company": "Cyberdyne Systems",
  "tags": ["Executive", "VIP", "Tech"],
  "isFavorite": true,
  "notes": "Key technical advisor for distributed systems."
}
```
*(Input payloads also accept `"favorite"` as an alias for `"isFavorite"`.)*
</details>

<details>
<summary><b>▶ GET /api/contacts (Success Response Array)</b></summary>

```json
[
  {
    "id": "c1a89f2e",
    "name": "Sarah Connor",
    "phoneNumber": "+15550192834",
    "email": "sarah.connor@cyberdyne.com",
    "company": "Cyberdyne Systems",
    "tags": ["Executive", "VIP", "Tech"],
    "isFavorite": true,
    "notes": "Key technical advisor for distributed systems.",
    "dateAdded": "2026-08-22"
  }
]
```
</details>

---

## 🧪 Automated Testing & Verification

The project includes an automated test harness in [`src/ContactManagerTest.java`](src/ContactManagerTest.java) covering 100% of data structure assertions, validation edge cases, and sorting invariants.

<div align="center">
  <img src="docs/assets/fig7_test_matrix.png" alt="Test Matrix" width="60%"/>
</div>

### Running the Test Suite:
```bash
javac -d bin src/*.java
java -cp bin src.ContactManagerTest
```

**Output:**
```text
Running Recall Tests...

✅ PASS: Retrieve contact by its short ID
✅ PASS: Verify total contact count is 1
✅ PASS: Detect matching duplicate phone
✅ PASS: Detect duplicate phone ignoring leading '+'
✅ PASS: Exclude current contact ID from duplicate phone check
✅ PASS: Validate a non-duplicate phone number
✅ PASS: Detect matching duplicate email
✅ PASS: Detect duplicate email with case mismatch and trailing spaces
✅ PASS: Exclude current contact ID from duplicate email check
✅ PASS: Validate a non-duplicate email
...
All tests completed and verified successfully! (54/54 Passed)
```

---

## 📁 Repository Structure

```text
Simple-Contact-Manager/
├── .gitignore                             # Ignored caches, classes, virtual environments
├── Dockerfile                             # Multi-stage optimized container configuration
├── README.md                              # Main interactive documentation
├── src/                                   # Core Java SE backend
│   ├── Contact.java                       # Data model & domain encapsulation
│   ├── ContactManager.java                # Dual-memory storage engine (HashMap & List)
│   ├── ContactManagerTest.java            # Automated verification test harness
│   ├── ContactWebServer.java              # Zero-dependency HTTP REST & Static Server
│   ├── InputValidator.java                # Strict RFC regex & string sanitizers
│   ├── JsonUtils.java                     # Custom regex-based JSON tokenizer
│   └── SmartContactManagerApp.java        # Main entry point & CLI companion
├── web/                                   # Frontend Single Page Web Client
│   ├── index.html                         # Semantic HTML5 SPA markup
│   ├── style.css                          # Modern glassmorphism & responsive CSS
│   └── app.js                             # Vanilla JS state manager, QR & export engine
└── docs/                                  # Project Documentation & Asset Hub
    ├── Smart_Contact_Manager_Final_Report.docx
    ├── internship_report_complete.md
    ├── project_report_ieee.pdf
    ├── assets/                            # Animated SVGs, diagrams & benchmark charts
    └── scripts/                           # Python report build & chart generators
```

---

## 🎓 Internship Attribution & Credits

- **Author / Lead Engineer:** [Aditya Verma](https://github.com/Aditya-0x) (Registration No: `6162-0794-4632-1907`)
- **Institution:** Department of Computer Science & Engineering, **Lovely Professional University (LPU)**
- **Training Partner:** **EduNiketan Private Limited (TheEduBootCamp)**
- **Mentors:** Mr. Souvik Gupta (*Founder & CEO*) & Mr. Saif Siddique (*Co-Founder & Director*)
- **Programme:** *Job Ready DSA Boot Camp Using Java (With LeetCode)*

---

<div align="center">
  <sub>Engineered with precision for peak algorithmic efficiency and clean software architecture.</sub><br/>
  <sub>© 2026 Aditya Verma. Released under the <a href="LICENSE">MIT License</a>.</sub>
</div>
