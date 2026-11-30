# DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING
## ARTIFICIAL INTELLIGENCE & ENGINEERING ACTIVITY

# NEXOAI
### AI-POWERED MULTI-MODAL CONVERSATIONAL & DIFFUSION ARTWORK SYNTHESIS CHATBOT

**Submitted by:**  
**GAURAV**  
USN: 1SB24CS071  

**Guide / Supervisor:**  
**Dr. KARTHIKA**  
Assistant Professor, Dept. of CSE  

**Date of Submission:** 30/11/2026  

---

## Table of Content

| Sl. No | Title | Page No |
|---|---|:---:|
| – | Acknowledgement | – |
| – | List of Figures and Tables | – |
| 01 | Abstract | 1 |
| 02 | Introduction | 2 |
| 03 | Problem Statement | 3 |
| 04 | Objectives | 4 |
| 05 | Literature Review | 5 |
| 06 | System Design | 6 |
| 07 | Technologies Used | 9 |
| 08 | Implementation | 10 |
| 09 | Testing and Evaluation | 11 |
| 10 | Results and Discussion | 12 |
| 11 | Conclusion | 13 |
| 12 | References | 14 |
| 13 | Appendix – Project Details | 15 |

---

## Acknowledgement

I would like to express my sincere gratitude to everyone who supported me in successfully planning, designing, and developing **NexoAI**.

I am deeply thankful to my project guide, **Dr. Karthika**, for her continuous guidance, encouragement, technical insights, and valuable suggestions throughout the lifecycle of this project. Her expertise helped streamline the application architecture and deepen my understanding of state-of-the-art Generative Artificial Intelligence and diffusion model integrations.

I also extend my sincere gratitude to the Department of Computer Science and Engineering and the institution for providing an inspiring learning environment, high-speed computational resources, and the opportunity to investigate practical applications of modern artificial intelligence.

I acknowledge the global open-source community and the engineering teams behind the core technologies utilized in this project, particularly Node.js, Express.js, Google Gemini (`@google/genai`), FLUX.1 Diffusion Engine, and standard modern web technologies (HTML5, CSS3, and ES6+ JavaScript).

Finally, I express my heartfelt gratitude to my family, peers, and friends who encouraged me through every stage of coding, testing, debugging, and documenting NexoAI.

**GAURAV**  
Department of Computer Science and Engineering  

---

## List of Figures and Tables

### List of Figures
| Figure | Title | Section |
|---|---|---|
| 1 | High-level architecture of NexoAI | 06. System Design |
| 2 | DFD Level 0 – Context Diagram | 06. System Design |
| 3 | DFD Level 1 – Interaction & Synthesis Flow | 06. System Design |
| 4 | Illustrative multi-modal conversational interaction | 08. Implementation |

### List of Tables
| Table | Title | Section |
|---|---|---|
| 1 | User conversational & synthesis requirements with examples | 03. Problem Statement |
| 2 | Comparison of conversational & multi-modal approaches | 05. Literature Review |
| 3 | Architectural modules of NexoAI | 06. System Design |
| 4 | Hardware and software requirements specification | 07. Technologies Used |
| 5 | Functional test cases and verification results | 09. Testing and Evaluation |

---

## 01. Abstract

Modern human-computer interaction is evolving rapidly beyond static request-response interfaces toward fluid, multi-modal conversational intelligence. Traditional web chatbots frequently suffer from unbuffered token latency, monolithic network requests that freeze user interfaces, lack of immediate client-side cancellation, exposure of confidential provider API keys in browser runtimes, and an inability to dynamically synthesize visual artwork alongside conversational text.

**NexoAI** is an advanced, production-grade, full-stack multi-modal conversational chatbot designed to deliver real-time intelligent reasoning, code generation, and diffusion-based AI image synthesis within an intuitive, ChatGPT-inspired user interface. Powered by the official Google Gemini API (utilizing the high-speed `gemini-2.5-flash` model) and the cutting-edge **FLUX.1 Diffusion Engine**, NexoAI provides human-like dialogue alongside rich visual generation.

The system is engineered using a decoupled, privacy-focused architecture: the frontend is constructed purely with vanilla HTML5, CSS3, and ES6+ JavaScript modules without heavy third-party framework dependencies, while the backend leverages a secure Node.js and Express.js runtime. Real-time token streaming is implemented via HTTP Server-Sent Events (SSE) paired with an adaptive client-side typewriter pacing buffer (~18ms interval), eliminating erratic token bursts and providing an organic typing experience. The application features a dedicated Image Mode bar offering multiple aspect ratios (`1:1`, `16:9`, `9:16`, `4:3`, `3:4`) and curated art styles (Cinematic, Photorealistic, Anime, Digital Art, Cyberpunk, and Minimalist).

Furthermore, NexoAI integrates sliding-window IP rate limiting, server-side payload schema validation, LocalStorage quota-resilient multi-chat history persistence, strict XSS sanitization, dark syntax-highlighted code cards, and a comprehensive test suite of 54 automated verification tests. The result is a robust, responsive, and secure artificial intelligence platform suitable for academic demonstration and real-world deployment.

**Keywords:** Artificial Intelligence, Multi-Modal Chatbot, Google Gemini API, FLUX.1 Diffusion Engine, Server-Sent Events (SSE), Typewriter Pacing, Node.js, Express.js, Rate Limiting, LocalStorage Persistence.

---

## 02. Introduction

The field of Natural Language Processing (NLP) and Artificial Intelligence has witnessed a historic paradigm shift with the emergence of Large Language Models (LLMs) and Latent Diffusion Models (LDMs). Users across engineering, academic, and creative domains now expect conversational systems that can reason across multi-turn contexts, produce syntax-highlighted software code, explain abstract concepts, and synthesize high-resolution imagery directly from descriptive natural language prompts.

### Motivation
Despite significant advancements in cloud-based foundation models, constructing a performant, consumer-friendly web application involves substantial engineering challenges. Typical web chat implementations exhibit several shortcomings:
- **Inadequate Streaming Experience:** Many applications wait for the entire completion before rendering, or suffer from abrupt token flashes that cause optical strain.
- **Client-Side Vulnerabilities:** Storing provider API credentials within browser client code or unencrypted client storage poses critical security risks.
- **Siloed Modalities:** Most implementations are strictly limited to text or require switching between disparate web tools for image generation and code development.
- **Lack of Local History & Session Portability:** Users lose previous conversations upon browser refresh unless cumbersome cloud database authentications are forced.

The motivation behind NexoAI is to engineer an accessible, unified, and aesthetically refined platform that resolves these bottlenecks by combining real-time LLM inference, adaptive pacing, diffusion-based artwork synthesis, and client-side history preservation within a zero-bloat architecture.

### Overview of the Project
NexoAI is implemented as a full-stack web application featuring an Express.js backend and an ES6+ modular frontend. The conversational interface communicates with Google Gemini through a streaming SSE pipeline, while visual artwork requests are processed through the FLUX.1 diffusion synthesis pipeline. Users can navigate chat history grouped chronologically, toggle light/dark/system themes, inspect syntax-highlighted code cards with one-click copy, and preview generated artwork in a responsive fullscreen lightbox.

---

## 03. Problem Statement

Traditional user search interfaces and legacy chatbot systems rely heavily on rigid keyword matching, structured database queries, or synchronous HTTP polling. When users attempt to express complex, multi-turn reasoning requests, conceptual programming questions, or artistic visual ideas, keyword-based search fails to comprehend semantic intent or emotional context.

Furthermore, standard generative AI web interfaces often lack granular control over aspect ratios and image styles, require costly enterprise cloud subscriptions, and fail to provide responsive cancellation mechanisms when a generation goes off-topic. In educational and developer workflows, raw markdown code is frequently rendered poorly without copy utilities, resulting in user frustration.

**Hence, the primary problem addressed in this project is: How to design and implement a secure, responsive, full-stack multi-modal chatbot that integrates real-time streaming language intelligence with customizable diffusion artwork synthesis while maintaining data security, input rate limiting, and persistent client-side conversation management.**

### Table 1: User conversational & synthesis requirements with examples
| User Requirement | Example Natural-Language Request | NexoAI Technical Handling |
|---|---|---|
| Real-Time Technical Guidance | "Explain how debouncing works in JavaScript and provide clean code with comments." | SSE token streaming via Gemini API; rendered in dark syntax card with copy action. |
| Interactive AI Artwork Synthesis | "/image A futuristic cybernetic neon lotus flower floating in dark water, cinematic." | FLUX.1 diffusion engine synthesis with aspect ratio and style enhancements. |
| Multi-Turn Follow-Up Refinement | "Now rewrite that previous code snippet in TypeScript using strict generic types." | Context memory history passed to backend; model refines prior response seamlessly. |
| Immediate Generation Abort | User presses "Stop" button mid-generation. | AbortController triggers upstream abort signal; partial response preserved cleanly. |
| Session & Artwork Portability | User refreshes tab or returns days later. | LocalStorage restores grouped chats, generated image data URIs, and user preferences. |

---

## 04. Objectives

The primary objective of this project is to research, design, develop, and evaluate **NexoAI**, a full-stack, multi-modal conversational chatbot capable of real-time natural language reasoning and high-resolution diffusion artwork generation.

### Specific Objectives
1. To develop a responsive, floating web chat interface featuring auto-expanding inputs, dynamic welcome screens, prompt suggestion cards, and dark/light/system theme adaptation.
2. To integrate the official Google Gemini SDK (`gemini-2.5-flash`) for low-latency reasoning and multi-turn conversational memory.
3. To implement an HTTP Server-Sent Events (SSE) streaming pipeline coupled with an adaptive client-side typewriter buffer (~18ms interval) for fluid response delivery.
4. To incorporate an AI image synthesis subsystem utilizing the FLUX.1 diffusion engine supporting five aspect ratios (`1:1`, `16:9`, `9:16`, `4:3`, `3:4`) and multiple artistic styles.
5. To enforce enterprise-grade security protocols, including sliding-window IP rate limiting, server-side payload validation, XSS escaping, and safe server-side `.env` key management.
6. To build a client-side multi-chat history manager supporting chronological grouping, real-time search, JSON/TXT export/import, and automatic storage quota management.

### Scope of the Project
#### In Scope
- Real-time bidirectional conversational workflows with context retention up to configured turn limits.
- High-resolution AI image synthesis, shimmer skeleton loading states, fullscreen lightbox preview, and 1-click HD downloads.
- Custom Markdown rendering supporting code blocks, tables, bold/italics, and secure link navigation.
- Unit and integration test suites validating middleware, parsers, and controllers.

#### Out of Scope & Limitations
- Centralized multi-user cloud authentication in the prototype; data resides securely in browser storage.
- Local fine-tuning of multi-billion parameter foundation weights directly on consumer client hardware.
- Voice speech-to-text recognition hardware peripherals (planned for future releases).

---

## 05. Literature Review / Background Study

This chapter surveys foundational literature in conversational artificial intelligence, real-time token transmission protocols, and latent diffusion architectures that informed the engineering of NexoAI.

### Conversational AI and Large Language Models
Modern conversational intelligence is anchored upon Transformer architectures and self-attention mechanisms originally formalized by Vaswani et al. (2017). Models such as Google Gemini leverage massive pre-training on diverse multimodal corpora to interpret context, follow intricate system instructions, and generate syntactically sound code and reasoning. In conversational chatbots, maintaining multi-turn context without exceeding token windows or incurring prohibitive latency requires strict payload truncation and sliding context limits.

### Streaming Protocols: Server-Sent Events vs WebSockets
LLMs generate output sequentially in tokens. Waiting for full response generation introduces perceived latencies of 5–15 seconds. While WebSockets provide bidirectional full-duplex communication, they introduce stateful connection overhead. Server-Sent Events (SSE) operate over standard HTTP/1.1 or HTTP/2 connections, utilizing unidirectional text streaming (`text/event-stream`). SSE is natively supported by modern browsers via the Streams API and offers automatic reconnection and lower proxy overhead, making it the superior architectural choice for unidirectional AI response delivery.

### Latent Diffusion Models for Image Synthesis
Text-to-image synthesis has transitioned from Generative Adversarial Networks (GANs) to Diffusion Models, which iteratively denoise Gaussian noise conditioned on text embeddings. FLUX.1 represents a premier modern diffusion architecture offering superior prompt adherence, photorealistic lighting, and rapid synthesis. Conditioning prompts with curated stylistic modifiers and mapping pixel dimensions to exact aspect ratios ensures aesthetic consistency without paid enterprise dependencies.

### Table 2: Comparison of common conversational & generative approaches
| Approach | Primary Purpose | Key Limitations | NexoAI Architecture |
|---|---|---|---|
| Static Polling Chatbot | Batch Q&A interaction | High latency; freezes UI; no progressive feedback | SSE streaming + typewriter pacing |
| Client-Side API Integration | Direct browser SDK calls | Exposes API keys in DevTools; vulnerable to theft | Secure backend proxy with `.env` isolation |
| Text-Only Chat Assistant | Dialogue and answering | Cannot produce visual graphics or concept art | Unified FLUX.1 diffusion synthesis |
| Heavy SPA Frameworks | React/Angular applications | Massive bundle sizes (>5MB); slow mobile startup | Vanilla HTML/CSS/ES6+ (<50KB footprint) |

---

## 06. System Design

### System Architecture
NexoAI follows a high-performance, decoupled client-server architecture. The browser client is responsible for DOM rendering, theme switching, input debouncing, typewriter buffering, and LocalStorage persistence. The Express.js backend acts as an authenticated security gateway that verifies input schemas, enforces rate limits, manages API keys, and routes requests to Google Gemini or the FLUX.1 diffusion engine.

```
+---------------------------------------------------------------------------------------+
|                                  HIGH-LEVEL ARCHITECTURE                              |
|                                                                                       |
|   +-------------------+          HTTP / SSE          +----------------------------+   |
|   |    Web Client     | ===========================> |      Express.js Server     |   |
|   | (HTML5 / CSS3/ JS)|                              | (Validation & Rate Limiter)|   |
|   +-------------------+                              +----------------------------+   |
|                                                                 /             \       |
|                                                     gemini-2.5-flash        FLUX.1    |
|                                                           /                     \     |
|                                            +---------------------+       +----------+ |
|                                            |  Google Gemini API  |       | Diffusion| |
|                                            +---------------------+       +----------+ |
+---------------------------------------------------------------------------------------+
```

### Workflow Stages
- **Stage 1 – User Input & Intent Detection:** User submits prompt or toggles Image Mode (`Alt+I`). Input intent router identifies whether prompt is text reasoning or visual synthesis.
- **Stage 2 – Client Validation & Placeholder Insertion:** Frontend verifies prompt validity, clears textarea, renders user bubble, and mounts an assistant placeholder (typing cursor or shimmer skeleton).
- **Stage 3 – Secure Server Routing:** Backend receives payload, validates schema via middleware, enforces sliding-window rate limit, and authorizes request.
- **Stage 4 – AI Model Processing:** Express service streams tokens from Gemini via SSE or fetches binary diffusion buffer from FLUX.1.
- **Stage 5 – Typewriter Pacing & DOM Rendering:** Client drains token queue smoothly (~18ms interval) with syntax-highlighted code cards or renders responsive image card.

### Table 3: Architectural modules of NexoAI
| Module Name | File Location | Functional Responsibility |
|---|---|---|
| UI & Event Controller | `public/js/ui.js`, `app.js` | Manages DOM tree, sidebar, modals, toasts, and keyboard shortcuts. |
| Chat & Stream Engine | `public/js/chat.js` | Handles SSE reader loop, typewriter queue, image rendering, and abort. |
| History & Storage | `public/js/history.js` | LocalStorage persistence, auto-titling, grouping, and export/import. |
| Markdown & Code Card | `public/js/markdown.js` | Custom AST parser, language detection, dark card styling, and XSS sanitization. |
| Backend Chat Router | `server/routes/chat.js` | SSE streaming endpoint, status check, and Gemini SDK invocation. |
| Image Synthesis Router | `server/routes/image.js` | FLUX.1 synthesis endpoint with aspect ratio and style parsing. |

### Configuration & Secret Management
All sensitive operational parameters, specifically the `GEMINI_API_KEY` and port configuration, are strictly loaded from a secure server-side `.env` file using `dotenv`. The client never receives or stores permanent credentials.

### Data Flow Diagrams (DFD)
#### DFD Level 0 – Context Diagram
```
[ User ]  <==== (Prompt / Image Command) ====>  ( Process 0: NexoAI )  <==== (Inference / Buffer) ====>  [ AI Cloud (Gemini / FLUX.1) ]
```

#### DFD Level 1 – Interaction & Synthesis Flow
```
[ User Input ] ---> [ 1.0 Client Intent Routing ] ---> [ 2.0 Security Proxy & Rate Limiter ] ---> [ 3.0 Model Inference (SSE / FLUX.1) ] ---> [ 4.0 Paced Rendering & LocalStorage Sync ]
```

### Key Architectural Advantages
- **Organic Typewriter Streaming:** Adapts bursty SSE tokens into an even ~18ms paced presentation.
- **Immediate Upstream Cancellation:** Halts upstream GPU compute when Stop is clicked via AbortController.
- **Unified Multi-Modal Workflow:** Text code analysis and visual image generation inside one coherent thread.
- **Zero-Dependency Footprint:** Under 50KB assets loaded with zero React/Tailwind overhead.
- **Storage Quota Resilience:** Auto-prunes oldest unpinned records upon `QuotaExceededError`.

---

## 07. Technologies Used

### Frontend Stack
- **HTML5 & CSS3:** Semantic markup, CSS Custom Properties, glassmorphism floating bar, mobile responsive drawers.
- **Modular JavaScript (ES6+):** ES modules (`ChatController`, `UIController`, `ChatHistoryManager`, `MarkdownRenderer`).
- **Custom Markdown Parser:** Regex and AST parser with XSS entity escaping and URL sanitizer.

### Backend Stack
- **Node.js (v18+ LTS):** Event-driven asynchronous runtime.
- **Express.js (v4.21+):** Routing framework handling `/api/chat` and `/api/image/generate`.
- **Sliding-Window Rate Limiter:** Custom middleware enforcing 30 req/min for chat and 20 req/min for image synthesis.

### AI Engine & Cloud Services
- **Google Gen AI SDK (`@google/genai` v1beta):** Unified SDK accessing `gemini-2.5-flash` with streaming.
- **FLUX.1 Diffusion Engine:** High-resolution image synthesis pipeline mapping exact aspect ratios.

### Table 4: Hardware and software requirements specification
| Category | Component | Minimum Requirement |
|---|---|---|
| Hardware | Processor | Intel Core i3 / AMD Ryzen 3 or higher |
| Hardware | Memory (RAM) | 4 GB minimum (8 GB recommended) |
| Hardware | Disk Storage | 500 MB free space for runtime and source |
| Hardware | Network | Active broadband Internet connection |
| Software | Operating System | Windows 10/11, macOS, or Linux |
| Software | JavaScript Runtime | Node.js v18.0.0 or higher |
| Software | Package Manager | npm v9.0.0 or higher |
| Software | Web Browser | Google Chrome, Mozilla Firefox, Microsoft Edge |

---

## 08. Implementation

### Implementation Overview
The application is launched locally via `npm start` running on port `3000`. The server serves the `/public` directory assets. Chat controllers initialize event delegation, establish connection status via `GET /api/chat/status`, and restore conversation history from LocalStorage.

### Conversational & Diffusion Synthesis Interaction Flow
When a user types regular dialogue or code requests, `sendMessage()` dispatches the multi-turn context array to `POST /api/chat`. Chunks flow over SSE and typewriter queues drain smoothly.

When an image prompt is submitted (via Image Mode or `/image`), `generateImage()` renders a shimmer skeleton loader and queries `POST /api/image/generate`. The base64 JPEG data URI is received, injected into the chat DOM, and cached in LocalStorage. Users can click the image to open the Fullscreen Lightbox or click "Download HD" to save the `.jpg` file.

---

## 09. Testing and Evaluation

NexoAI was rigorously verified using Node.js's native test runner (`node --test`). A total of **54 unit and integration tests** were written and executed with a 100% pass rate.

### Table 5: Functional test cases and verification results
| Test ID | Test Target | Expected Behavior | Observed Result |
|---|---|---|---|
| TC-01 | Gemini SSE Streaming | Accumulates tokens smoothly; terminates on `done:true`. | Pass (Buffered & paced) |
| TC-02 | Response Abort | Stop action aborts stream; preserves partial response cleanly. | Pass (No unhandled exceptions) |
| TC-03 | FLUX.1 Image Synthesis | Synthesizes base64 JPEG with valid aspect ratio dimensions. | Pass (Accurate dimension mapping) |
| TC-04 | Rate Limiting Middleware | Allows valid calls; blocks excess with HTTP 429. | Pass (Headers set; 429 enforced) |
| TC-05 | Chat Request Validation | Rejects missing messages, empty content, or oversized payloads. | Pass (HTTP 400 schema enforced) |
| TC-06 | XSS Sanitization | Neutralizes malicious script tags in markdown and link protocols. | Pass (Entities escaped) |
| TC-07 | LocalStorage Multi-Chat | Restores chats, grouping, pinning, and auto-generates titles. | Pass (Persistence validated) |
| TC-08 | Storage Quota Resilience | Auto-prunes oldest unpinned chat upon `QuotaExceededError`. | Pass (Storage saved safely) |

All 54 automated tests pass in approximately **240 milliseconds**.

---

## 10. Results and Discussion

### Results
The deployed NexoAI application achieves sub-second initial token streaming latency and fluid visual typing. The FLUX.1 diffusion pipeline synthesizes full 512x512 and 768x432 artwork buffers within 3–6 seconds without requiring paid client tiers.

### Key Findings
- **Client Pacing Solves Visual Fatigue:** Raw SSE chunks arrive erratically; ~18ms character queue pacing transforms the interaction into an organic human-like response.
- **Server-Side API Proxy Protects Credentials:** Housing API keys in server `.env` prevents key leaks.
- **Zero-Bloat Vanilla Stack Delivers High Performance:** Loading native HTML/CSS/JS delivers instant responsiveness without bundle compilation delays.

### Limitations
- LLM outputs can occasionally hallucinate facts; code and references should be verified.
- Uptime is partially dependent on upstream Google GenAI cloud service availability.

### Project Repository Link
The complete open-source source code, test suites, and documentation are hosted on GitHub:  
**https://github.com/gitgaurav-web/NexoAi**

---

## 11. Conclusion

**NexoAI** establishes a robust, highly capable, and secure conversational artificial intelligence platform that unites cutting-edge Large Language Models with Latent Diffusion image synthesis. By replacing rigid catalogue lookups and static chat interfaces with an adaptive streaming typewriter pipeline, customizable aspect ratios, and intelligent intent parsing, NexoAI demonstrates how modern web applications can deliver multi-modal AI capabilities cleanly and securely.

### Future Work
- **Voice Interaction Subsystem:** Add Web Speech API integration for bidirectional voice dialogue.
- **Multimodal Document Analysis:** Enable drag-and-drop PDF and spreadsheet semantic analysis.
- **Cross-Device Cloud Sync:** Introduce optional encrypted PostgreSQL/Supabase database synchronization.
- **Prompt Inpainting & Outpainting:** Add canvas editing tools to alter specific image segments.

---

## 12. References

1. Google, “Gemini API Documentation & SDK Reference,” Google AI for Developers, 2026. Available: `https://ai.google.dev/gemini-api/docs`
2. Vaswani, A. et al., “Attention Is All You Need,” *Advances in Neural Information Processing Systems (NeurIPS)*, 2017.
3. Black Forest Labs, “FLUX.1 Text-to-Image Diffusion Models,” Technical Report & Specifications, 2024. Available: `https://blackforestlabs.ai`
4. Node.js Foundation, “Node.js v18+ LTS Architecture Documentation,” 2026. Available: `https://nodejs.org/docs/`
5. Express.js Community, “Express: Fast, Minimalist Web Framework for Node.js,” 2026. Available: `https://expressjs.com/`
6. Mozilla Developer Network (MDN), “Server-Sent Events (SSE) & Streams API Specification,” MDN Web Docs, 2026. Available: `https://developer.mozilla.org/`
7. Open Web Application Security Project (OWASP), “Top 10 Security Guidelines for LLM Applications,” 2025.
8. Ricci, F. et al. (eds.), *Recommender Systems Handbook*, Springer, 2022.

---

## 13. Appendix – Project Details

| Field | Details |
|---|---|
| **Project Title** | **NexoAI – AI-Powered Multi-Modal Conversational & Diffusion Synthesis Chatbot** |
| **Student Name** | **GAURAV** |
| **USN / Roll No** | **1SB24CS071** |
| **Department** | **Department of Computer Science and Engineering** |
| **Guide / Supervisor** | **Dr. KARTHIKA** (Assistant Professor) |
| **Institution** | **College of Engineering and Technology** |
| **Project Type** | **Full-Stack Multi-Modal AI Web Application** |
| **Primary Technologies** | HTML5, CSS3, ES6+ JavaScript, Node.js, Express.js, Google Gemini API, FLUX.1 Diffusion Engine |
| **Security Features** | Sliding-window rate limiting, input validation schemas, .env key isolation, XSS escaping |
| **Automated Tests** | 54 Unit and Integration Tests (100% Pass Rate via `npm test`) |
| **Open-Source Repository** | [https://github.com/gitgaurav-web/NexoAi](https://github.com/gitgaurav-web/NexoAi) |
| **Date of Submission** | **30/11/2026** |
