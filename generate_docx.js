import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  ImageRun,
  WidthType,
  AlignmentType,
  BorderStyle,
  Footer,
  PageNumber,
  PageBreak,
  ShadingType
} from 'docx';

const FONT_FAMILY = 'Segoe UI';
const COLOR_NAVY = '0E294B';
const COLOR_BLUE = '1D5B9B';
const COLOR_TEXT = '1F2937';
const COLOR_MUTED = '4B5563';
const COLOR_BORDER = 'CBD5E1';

const DIAGRAM_DIR = 'C:/Users/gaura/.gemini/antigravity/brain/9239db1f-ebbe-4b79-8162-beb55a445f35/scratch/diagrams';

function p(text, options = {}) {
  const runs = Array.isArray(text)
    ? text.map(part =>
        typeof part === 'string'
          ? new TextRun({
              text: part,
              font: FONT_FAMILY,
              size: options.size || 21,
              color: options.color || COLOR_TEXT
            })
          : new TextRun({
              font: FONT_FAMILY,
              size: options.size || 21,
              color: options.color || COLOR_TEXT,
              ...part
            })
      )
    : [
        new TextRun({
          text,
          font: FONT_FAMILY,
          size: options.size || 21, // 10.5pt
          bold: options.bold || false,
          italics: options.italics || false,
          color: options.color || COLOR_TEXT
        })
      ];

  return new Paragraph({
    alignment: options.alignment || AlignmentType.LEFT,
    spacing: {
      before: options.before !== undefined ? options.before : 60,
      after: options.after !== undefined ? options.after : 110,
      line: options.line || 276
    },
    children: runs
  });
}

function bullet(text, boldPrefix = '') {
  const children = [];
  if (boldPrefix) {
    children.push(
      new TextRun({
        text: boldPrefix,
        font: FONT_FAMILY,
        size: 21,
        bold: true,
        color: COLOR_TEXT
      })
    );
  }
  children.push(
    new TextRun({
      text,
      font: FONT_FAMILY,
      size: 21,
      color: COLOR_TEXT
    })
  );

  return new Paragraph({
    bullet: { level: 0 },
    alignment: AlignmentType.LEFT,
    spacing: { before: 40, after: 75, line: 265 },
    children
  });
}

function numberedItem(num, boldPrefix, text) {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    indent: { left: 360, hanging: 240 },
    spacing: { before: 45, after: 80, line: 268 },
    children: [
      new TextRun({
        text: `${num}. `,
        font: FONT_FAMILY,
        size: 21,
        bold: true,
        color: COLOR_TEXT
      }),
      ...(boldPrefix
        ? [
            new TextRun({
              text: boldPrefix,
              font: FONT_FAMILY,
              size: 21,
              bold: true,
              color: COLOR_TEXT
            })
          ]
        : []),
      new TextRun({
        text,
        font: FONT_FAMILY,
        size: 21,
        color: COLOR_TEXT
      })
    ]
  });
}

function chapterHeading(title) {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { before: 220, after: 140 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 6, color: COLOR_BORDER, space: 6 }
    },
    children: [
      new TextRun({
        text: title,
        font: FONT_FAMILY,
        size: 28, // 14pt
        bold: true,
        color: COLOR_NAVY
      })
    ]
  });
}

function subHeading(title) {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { before: 160, after: 90 },
    children: [
      new TextRun({
        text: title,
        font: FONT_FAMILY,
        size: 23, // 11.5pt
        bold: true,
        color: COLOR_BLUE
      })
    ]
  });
}

function minorHeading(title) {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { before: 120, after: 70 },
    children: [
      new TextRun({
        text: title,
        font: FONT_FAMILY,
        size: 21, // 10.5pt
        bold: true,
        color: COLOR_TEXT
      })
    ]
  });
}

function figureCaption(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 60, after: 160 },
    children: [
      new TextRun({
        text,
        font: FONT_FAMILY,
        size: 20, // 10pt
        italics: true,
        color: COLOR_MUTED
      })
    ]
  });
}

function pageBreak() {
  return new Paragraph({
    children: [new PageBreak()]
  });
}

const tableBorders = {
  top: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
  left: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
  right: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
  insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER },
  insideVertical: { style: BorderStyle.SINGLE, size: 4, color: COLOR_BORDER }
};

function createStyledTable(headers, rows, colWidthPercents = []) {
  const tableRows = [];

  const headerCells = headers.map((h, i) => {
    return new TableCell({
      width: colWidthPercents[i]
        ? { size: colWidthPercents[i], type: WidthType.PERCENTAGE }
        : undefined,
      shading: {
        fill: COLOR_NAVY,
        type: ShadingType.CLEAR
      },
      margins: { top: 130, bottom: 130, left: 150, right: 150 },
      children: [
        new Paragraph({
          alignment: AlignmentType.LEFT,
          spacing: { before: 20, after: 20 },
          children: [
            new TextRun({
              text: h,
              font: FONT_FAMILY,
              size: 20, // 10pt
              bold: true,
              color: 'FFFFFF'
            })
          ]
        })
      ]
    });
  });
  tableRows.push(new TableRow({ children: headerCells, tableHeader: true }));

  for (const row of rows) {
    const rowCells = row.map((cellText, i) => {
      return new TableCell({
        width: colWidthPercents[i]
          ? { size: colWidthPercents[i], type: WidthType.PERCENTAGE }
          : undefined,
        margins: { top: 105, bottom: 105, left: 150, right: 150 },
        children: [
          new Paragraph({
            alignment: AlignmentType.LEFT,
            spacing: { before: 15, after: 15, line: 245 },
            children: [
              new TextRun({
                text: String(cellText),
                font: FONT_FAMILY,
                size: 19.5, // ~9.75pt
                color: COLOR_TEXT
              })
            ]
          })
        ]
      });
    });
    tableRows.push(new TableRow({ children: rowCells }));
  }

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: tableBorders,
    rows: tableRows
  });
}

async function createImageParagraph(filename, targetWidth = 600) {
  const fullPath = path.join(DIAGRAM_DIR, filename);
  const data = fs.readFileSync(fullPath);
  const meta = await sharp(data).metadata();
  const scaledHeight = Math.round((meta.height / meta.width) * targetWidth);

  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: 60 },
    children: [
      new ImageRun({
        data,
        type: 'png',
        transformation: {
          width: targetWidth,
          height: scaledHeight
        }
      })
    ]
  });
}

async function buildReport() {
  const imgFig1 = await createImageParagraph('fig1_architecture.png', 610);
  const imgFig2 = await createImageParagraph('fig2_dfd0.png', 600);
  const imgFig3 = await createImageParagraph('fig3_dfd1.png', 610);
  const imgFig4 = await createImageParagraph('fig4_flowchart.png', 590);
  const imgFig5 = await createImageParagraph('fig4_welcome_screen.png', 590);
  const imgFig6 = await createImageParagraph('fig5_multiturn_chat.png', 590);

  const doc = new Document({
    creator: 'Gaurav',
    title: 'NexoAI – Multi-Modal AI Chatbot Project Report',
    description: 'Artificial Intelligence Activity Report for NexoAI',
    styles: {
      default: {
        document: {
          run: {
            font: FONT_FAMILY,
            size: 21,
            color: COLOR_TEXT
          }
        }
      }
    },
    sections: [
      // ================================================================
      // PAGE 1: TITLE & PROJECT DETAILS
      // ================================================================
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 }, // A4
            margin: { top: 1152, right: 1152, bottom: 1152, left: 1152 } // 0.8 inch
          }
        },
        children: [
          p('SRI SAIRAM COLLEGE OF ENGINEERING', {
            alignment: AlignmentType.CENTER,
            bold: true,
            size: 25,
            color: '111827',
            before: 120,
            after: 40
          }),
          p('DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING', {
            alignment: AlignmentType.CENTER,
            bold: true,
            size: 23,
            color: '111827',
            before: 0,
            after: 60
          }),
          p('Artificial Intelligence Activity — Course: Artificial Intelligence (BCS515B) | 5th Semester / 3rd Year', {
            alignment: AlignmentType.CENTER,
            bold: true,
            size: 20,
            color: COLOR_BLUE,
            before: 0,
            after: 220
          }),

          p('NexoAI', {
            alignment: AlignmentType.CENTER,
            bold: true,
            size: 44, // 22pt
            color: '000000',
            before: 80,
            after: 80
          }),
          p('Full-Stack Multi-Modal Conversational AI Web Application with Streaming Responses, Diffusion Image Synthesis, and Browser Session Management', {
            alignment: AlignmentType.CENTER,
            size: 22,
            color: COLOR_MUTED,
            before: 0,
            after: 420
          }),

          p('Project Details', {
            bold: true,
            size: 26, // 13pt
            color: COLOR_NAVY,
            before: 120,
            after: 160
          }),

          createStyledTable(
            ['Field', 'Details'],
            [
              ['Project Title', 'NexoAI — Multi-Modal Conversational AI & Diffusion Image Chatbot'],
              ['Student', 'Gaurav'],
              ['USN', '[Enter Your USN]'],
              ['Course', 'Artificial Intelligence (BCS515B) — 5th Semester / 3rd Year'],
              ['Department', 'Computer Science and Engineering'],
              ['Guide', 'Dr. Karthika K'],
              ['Institution', 'Sri Sairam College of Engineering'],
              ['Deployment', 'Local prototype (http://localhost:3000) & GitHub Repository'],
              ['Primary Technologies', 'HTML5, CSS3, ES6+ JavaScript, Node.js, Express, @google/genai, Sharp, dotenv'],
              ['Primary AI Models', 'gemini-2.5-flash (Fallback: gemini-3.5-flash-lite) & FLUX.1 Diffusion'],
              ['Automated Verification', '61 Unit & Integration Tests (100% Pass via npm test)'],
              ['Date of Submission', '06/12/2026']
            ],
            [28, 72]
          )
        ]
      },

      // ================================================================
      // BODY PAGES (WITH CLEAN FOOTER PAGE NUMBERS)
      // ================================================================
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 }, // A4
            margin: { top: 1152, right: 1152, bottom: 1152, left: 1152 }
          }
        },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    text: 'NexoAI — AI Activity Report (BCS515B)     |     Page ',
                    font: FONT_FAMILY,
                    size: 18,
                    color: COLOR_MUTED
                  }),
                  new TextRun({
                    children: [PageNumber.CURRENT],
                    font: FONT_FAMILY,
                    size: 18,
                    bold: true,
                    color: COLOR_NAVY
                  })
                ]
              })
            ]
          })
        },
        children: [
          // ---------------- TABLE OF CONTENTS ----------------
          p('Table of Contents', {
            bold: true,
            size: 28,
            color: COLOR_NAVY,
            before: 40,
            after: 180
          }),
          createStyledTable(
            ['Sl. No', 'Section Title', 'Primary Focus'],
            [
              ['—', 'Acknowledgement', 'Guidance, institutional support, and tool credits'],
              ['—', 'List of Figures and Tables', 'Index of diagrams, flowchart, screenshots, and tables'],
              ['01', 'Abstract', 'System summary, multi-modal architecture, and core capabilities'],
              ['02', 'Introduction', 'Context, motivation, and project overview'],
              ['03', 'Problem Statement', 'Conversational state, streaming control, diffusion synthesis, and API security'],
              ['04', 'Objectives', 'Functional goals, in-scope items, and prototype boundaries'],
              ['05', 'Literature Review / Background Study', 'LLMs, SSE streaming, latent diffusion, and gap analysis'],
              ['06', 'System Design', 'Client-server architecture, workflow, modules, DFDs, flowchart, and advantages'],
              ['07', 'Technologies Used', 'Frontend, backend, Gemini SDK, FLUX.1 image service, and requirements'],
              ['08', 'Implementation', 'Module breakdown, UI features, and live browser screenshots'],
              ['09', 'Testing and Evaluation', '61 automated tests and functional verification across API and UI'],
              ['10', 'Results and Discussion', 'Observed behavior, key findings, limitations, and repository link'],
              ['11', 'Conclusion', 'Project summary and planned future enhancements'],
              ['12', 'References', 'Official documentation and technical references'],
              ['13', 'Appendix – Project Details', 'Summary metadata table for academic record']
            ],
            [12, 38, 50]
          ),

          // ---------------- ACKNOWLEDGEMENT ----------------
          chapterHeading('Acknowledgement'),
          p('I express my sincere gratitude to my guide, Dr. Karthika K, Department of Computer Science and Engineering, Sri Sairam College of Engineering, for her guidance, feedback, and encouragement throughout this Artificial Intelligence (BCS515B) activity. Her direction helped shape the engineering structure and practical execution of the NexoAI prototype.'),
          p('I also thank the Department of Computer Science and Engineering and Sri Sairam College of Engineering for providing the academic environment to design, implement, and test applied artificial intelligence software. Finally, I acknowledge the maintainers of Node.js, Express, the Google Gen AI SDK, Sharp, FLUX.1 diffusion services, and open web platform standards that support this project.'),

          // ---------------- LIST OF FIGURES AND TABLES ----------------
          chapterHeading('List of Figures and Tables'),
          subHeading('List of Figures'),
          createStyledTable(
            ['Figure', 'Title', 'Section'],
            [
              ['Figure 1', 'High-level architecture of NexoAI', '06. System Design'],
              ['Figure 2', 'DFD Level 0 – Context Diagram', '06. System Design'],
              ['Figure 3', 'DFD Level 1 – Streaming Chat, Image & History Flow', '06. System Design'],
              ['Figure 4', 'End-to-End User Request & Synthesis Flowchart', '06. System Design'],
              ['Figure 5', 'Welcome screen, persona selector, and sidebar chat management view', '08. Implementation'],
              ['Figure 6', 'Multi-turn conversation, context recall, and syntax-highlighted code card', '08. Implementation']
            ],
            [16, 62, 22]
          ),

          subHeading('List of Tables'),
          createStyledTable(
            ['Table', 'Title', 'Section'],
            [
              ['Table 1', 'Core chat interaction challenges and engineering responses', '03. Problem Statement'],
              ['Table 2', 'Comparison of conversational web chatbot approaches', '05. Literature Review'],
              ['Table 3', 'Modules of NexoAI', '06. System Design'],
              ['Table 4', 'Hardware and software requirements', '07. Technologies Used'],
              ['Table 5', 'Functional and automated test cases', '09. Testing and Evaluation'],
              ['Table 6', 'Appendix – Project summary details', '13. Appendix']
            ],
            [16, 62, 22]
          ),

          // ---------------- 01. ABSTRACT ----------------
          chapterHeading('01. Abstract'),
          p('Browser-based artificial intelligence assistants require reliable state handling, responsive output delivery, safe credential management, and rich visual interactivity to remain practical during multi-turn sessions. NexoAI is a full-stack, multi-modal conversational web application that connects a modular vanilla JavaScript frontend to the Google Gemini API and the FLUX.1 Diffusion Engine through a hardened Node.js and Express backend server.'),
          p('The frontend is engineered with semantic HTML5, custom CSS3 themes (Dark, Light, and System Default), and modular ES6+ controllers inside public/index.html, public/css/, and public/js/. It dispatches conversation turns, multimodal file attachments (PDFs and photos), persona preferences, and live web search flags to POST /api/chat, while routing visual generation requests (/image or Image Mode) to POST /api/image/generate. On the backend, server.js and modular Express routes load credentials securely via dotenv, enforce sliding-window IP rate limits, validate payload schemas, and stream Gemini responses using @google/genai (gemini-2.5-flash with automatic gemini-3.5-flash-lite fallback).'),
          p('Users can switch between five specialized AI personas, enable live Google Search grounding, attach PDFs or images for vision analysis, generate custom aspect-ratio artwork with FLUX.1 and Sharp auto-cropping, search and pin chats, export/import archives, and abort in-flight generations instantaneously via AbortController. Chat sessions persist cleanly in localStorage with automatic quota-error pruning, verified across 61 automated unit and integration tests.'),
          p([
            { text: 'Keywords: ', bold: true, color: COLOR_NAVY },
            { text: 'Artificial Intelligence, Multi-Modal Chatbot, Google Gemini API, FLUX.1 Diffusion, Server-Sent Events (SSE), Node.js, Express, Rate Limiting, localStorage, JavaScript' }
          ]),

          // ---------------- 02. INTRODUCTION ----------------
          chapterHeading('02. Introduction'),
          p('Large language models and latent diffusion architectures enable software interfaces to hold open-ended dialogues, write and debug software, analyze uploaded documents, and synthesize custom artwork from natural-language prompts. Engineering a dependable web application around hosted foundation models involves more than forwarding a single prompt; it requires streaming partial output smoothly, isolating API secrets on the server, preventing abuse via rate limiting, handling network interruptions gracefully, and persisting user sessions cleanly without heavyweight frontend frameworks.'),

          subHeading('Motivation'),
          p('Many starter AI prototypes expose API credentials in browser code, omit prior conversation turns, freeze the user interface while awaiting monolithic JSON replies, or restrict interaction solely to plain text. NexoAI was designed as a comprehensive engineering solution implementing full-turn history forwarding, Server-Sent Events (SSE) streaming with adaptive ~18ms typewriter pacing, user-triggered AbortController cancellation, multimodal PDF/photo vision, and integrated FLUX.1 diffusion artwork generation using pure web standards.'),

          subHeading('Overview of the Project'),
          p('NexoAI executes locally on Express (defaulting to port 3000) and serves static frontend assets from public/. The backend exposes /api/chat for SSE text/multimodal streaming, /api/chat/status for safe key status checks, /api/image/generate for FLUX.1 artwork synthesis, and /api/health for runtime diagnostics. System instructions dynamically adapt to five specialized personas (General, Coding Expert, Study Mentor, Professional Writer, and Research Analyst), while client controllers manage real-time search, pinned groups, markdown code cards, and fullscreen image previews.'),

          // ---------------- 03. PROBLEM STATEMENT ----------------
          chapterHeading('03. Problem Statement'),
          p('A naive browser chatbot degrades rapidly in everyday use when request payloads drop conversation history, streaming replies cannot be aborted mid-flight, abruptly disconnected streams are falsely marked complete, malicious markdown outputs inject unsafe HTML, or localStorage overflows on long chats. Additionally, storing API keys in browser scripts or localStorage exposes sensitive credentials to theft, and unvalidated API endpoints leave servers vulnerable to oversized payloads or spam.'),
          p([
            { text: 'Therefore, the problem addressed in this project is: ', bold: true },
            { text: 'How to architect and build a secure, responsive, full-stack multi-modal AI chatbot powered by Google Gemini and FLUX.1 that preserves multi-turn context, streams replies smoothly with instant AbortController cancellation, enforces server-side rate limiting and schema validation, manages browser chat persistence reliably, and keeps API secrets protected on the Express server.' }
          ]),

          createStyledTable(
            ['Interaction Need', 'Engineering Requirement in NexoAI'],
            [
              ['Continuous multi-turn context', 'Filter valid turns and attachments, format alternating user/model payloads, and enforce configurable turn limits (maxTurns) up to 20–50 turns.'],
              ['Responsive streaming & stop control', 'Stream SSE chunks from /api/chat, pace display via an ~18ms typewriter buffer, and propagate AbortController signals to cancel upstream generation.'],
              ['Multimodal analysis & artwork', 'Accept PDF/image inlineData attachments (up to 25MB) for Gemini vision and route /image prompts to FLUX.1 with aspect-ratio mapping.'],
              ['Chat history organization', 'Support pinned, chronological groups (Today, Yesterday, 7 Days, Older), real-time search, inline rename, JSON/TXT export/import, and quota auto-pruning.'],
              ['API key & security protection', 'Load GEMINI_API_KEY via server .env (with optional tab-only sessionStorage key), enforce sliding-window rate limits, and escape all HTML/URLs against XSS.']
            ],
            [28, 72]
          ),
          figureCaption('Table 1: Core chat interaction challenges and engineering responses'),

          // ---------------- 04. OBJECTIVES ----------------
          chapterHeading('04. Objectives'),
          p('The primary objective of this project is to design, implement, and verify a full-stack multi-modal AI chatbot backed by Node.js, Express, the Google Gemini API, and FLUX.1 diffusion synthesis for local prototype and academic demonstration.'),

          subHeading('Specific Objectives'),
          numberedItem(1, '', 'To build a modular Express backend (server.js with routes, services, and middleware) exposing SSE /api/chat streaming and /api/image/generate synthesis endpoints with sliding-window IP rate limiting and strict payload validation.'),
          numberedItem(2, '', 'To support multi-turn conversational context, five specialized AI personas, optional live Google Search grounding, and multimodal PDF/photo attachment analysis.'),
          numberedItem(3, '', 'To stream assistant replies over SSE into a smooth ~18ms typewriter queue with instant cancellation via an AbortController-backed Stop button and automatic model fallback on temporary 503 load spikes.'),
          numberedItem(4, '', 'To integrate FLUX.1 image synthesis supporting five aspect ratios (1:1, 16:9, 9:16, 4:3, 3:4), six art styles, Sharp watermark cropping, fullscreen lightbox preview, and 1-click HD download.'),
          numberedItem(5, '', 'To implement XSS-safe Markdown rendering with syntax-highlighted dark code cards, copy buttons, reaction toggles, message editing/regeneration, and quota-resilient localStorage persistence.'),

          subHeading('Scope of the Project'),
          minorHeading('In scope:'),
          bullet('Responsive web interface in vanilla HTML5, CSS3, and ES6+ JavaScript with Dark, Light, and System themes.'),
          bullet('Streaming text and multimodal PDF/photo analysis via @google/genai (gemini-2.5-flash with gemini-3.5-flash-lite fallback).'),
          bullet('AI image generation via FLUX.1 diffusion, shimmer loading states, lightbox zoom, and local history storage.'),
          bullet('Automated verification suite comprising 61 unit and integration tests executed via Node\'s native test runner.'),

          minorHeading('Out of scope and limitations:'),
          bullet('Multi-user server-side database storage, OAuth authentication, or cross-device cloud synchronization.'),
          bullet('Audio/video synthesis or live real-time voice streaming (planned for future iterations).'),
          bullet('Public cloud production hosting with distributed Redis rate limiting.'),

          // ---------------- 05. LITERATURE REVIEW ----------------
          chapterHeading('05. Literature Review / Background Study'),
          p('Modern conversational web applications combine instruction-tuned large language models, real-time streaming transport protocols, latent diffusion pipelines, and resilient client state storage. Rather than training domain-specific neural networks from scratch, lightweight web architectures invoke hosted foundation models over HTTPS while focusing on perceived latency, context structuring, security boundaries, and interface responsiveness [1].'),

          subHeading('Large Language Models, Personas & Grounding'),
          p('Transformer-based instruction-following models [8] process sequences of alternating user and model turns alongside a system instruction that governs persona, tone, and formatting rules [1]. Passing structured turn history and inline base64 media parts on each request allows the model to resolve follow-up refinements and analyze attached documents without stateful server memory. Coupling the model with search grounding tools mitigates knowledge cutoff limitations for time-sensitive queries.'),

          subHeading('Streaming Delivery, Diffusion & Client State'),
          p('Monolithic HTTP POST requests leave users staring at blank screens until complete generation finishes. Streaming token chunks over Server-Sent Events (SSE) using standard HTTP headers reduces time-to-first-byte and enables immediate user cancellation via AbortSignal [6]. Similarly, modern text-to-image synthesis relies on latent diffusion models such as FLUX.1 [3] to render coherent visual artwork from enhanced prompts. On the client, localStorage provides fast synchronous persistence for conversation trees, while sessionStorage isolates ephemeral session keys from permanent disk storage [7].'),

          createStyledTable(
            ['Approach', 'Typical Role', 'Trade-off', 'Choice in NexoAI'],
            [
              ['Full-framework SPA', 'React/Next apps with bundlers', 'High build complexity and larger client bundle', 'Vanilla HTML5, CSS3 & ES6+ modules served by Express'],
              ['Non-streaming POST', 'Simple form queries', 'Longer wait before first visible character', 'SSE stream from /api/chat with ~18ms typewriter pacing'],
              ['Server-backed DB', 'Multi-user cloud accounts', 'Requires database setup, auth & migrations', 'Browser localStorage with auto-pruning & JSON export/import'],
              ['Client-side API calls', 'Quick browser demos', 'Exposes secret API key in network inspector', 'Server-side @google/genai proxy using .env isolation'],
              ['Text-only chatbot', 'Q&A dialogue only', 'Cannot create visual concepts or diagrams', 'Unified FLUX.1 diffusion pipeline with Sharp auto-cropping']
            ],
            [20, 23, 27, 30]
          ),
          figureCaption('Table 2: Comparison of conversational web chatbot approaches'),

          // ---------------- 06. SYSTEM DESIGN ----------------
          chapterHeading('06. System Design'),
          p('NexoAI implements a two-tier decoupled client-server architecture. The browser loads modular static assets from Express, manages grouped conversations in localStorage, buffers streamed chunks through a typewriter queue, and dispatches validated requests to /api/chat or /api/image/generate. Express enforces IP rate limits and request schemas, injects secure .env credentials, invokes Google Gemini or FLUX.1, and streams responses back to the browser.'),

          subHeading('System Architecture'),
          imgFig1,
          figureCaption('Figure 1: High-level architecture of NexoAI'),

          subHeading('Workflow'),
          numberedItem(1, 'Session & Input Preparation: ', 'The user enters a prompt, optionally attaches PDFs/images, selects an AI persona, or toggles Web Search / Image Mode (Alt+I). On the first turn, HistoryManager auto-generates a concise conversation title and persists it in localStorage.'),
          numberedItem(2, 'Intent Routing & Request Dispatch: ', 'chat.js detects image commands (/image or Image Mode) vs conversational queries. For chats, it slices recent turns up to maxTurns, attaches an AbortController signal, swaps Send to Stop, and sends POST /api/chat.'),
          numberedItem(3, 'Server Validation, Rate Limiting & Inference: ', 'Express middleware verifies IP limits (60/min chat, 20/min image) and validates schemas. gemini.js streams chunks via ai.models.generateContentStream (with automatic fallback to gemini-3.5-flash-lite on 503 overload), while image.js synthesizes FLUX.1 JPEG buffers cropped cleanly via sharp.'),
          numberedItem(4, 'Client Rendering & Completion: ', 'Incoming SSE chunks fill a character queue drained every ~18ms through MarkdownRenderer (rendering dark code cards and sanitized links). Image responses populate interactive cards with Lightbox zoom and HD download, updating localStorage upon completion or clean abort.'),

          subHeading('Modules Used'),
          createStyledTable(
            ['Module', 'Technology / File', 'Role'],
            [
              ['Chat Interface & Themes', 'HTML5, CSS3 (public/index.html, css/style.css, themes.css, responsive.css)', 'Provides collapsible sidebar, welcome screen, persona menu, image mode bar, modals, and Dark/Light/System themes.'],
              ['Client Controllers', 'Vanilla ES6+ JS (public/js/app.js, chat.js, ui.js)', 'Orchestrates events, shortcuts, SSE stream parsing, 18ms typewriter pacing, file attachments, and AbortController stop.'],
              ['History & Markdown', 'ES6+ JS (public/js/history.js, markdown.js, settings.js)', 'Manages localStorage grouping/export/import with quota auto-pruning, sessionStorage keys, and XSS-safe Markdown cards.'],
              ['Express Gateway & Security', 'Node.js, Express (server.js, middleware/rateLimit.js, validateChat.js, validateImage.js)', 'Enforces CORS, trust-proxy IP rate limiting, payload schemas, and mounts /api/chat, /api/image, and /api/health.'],
              ['AI & Diffusion Services', '@google/genai, Sharp, dotenv (server/services/gemini.js, image.js)', 'Connects to Google Gemini (personas, search grounding, vision, 503 fallback) and FLUX.1 diffusion with Sharp cropping.']
            ],
            [22, 34, 44]
          ),
          figureCaption('Table 3: Modules of NexoAI'),

          subHeading('Data Flow Diagram'),
          minorHeading('DFD Level 0 – Context Diagram'),
          imgFig2,
          figureCaption('Figure 2: DFD Level 0 – Context Diagram'),

          minorHeading('DFD Level 1 – Streaming Chat, Image & History Flow'),
          imgFig3,
          figureCaption('Figure 3: DFD Level 1 – Streaming Chat, Image & History Flow'),

          subHeading('End-to-End Execution Flowchart'),
          p('Figure 4 illustrates the complete decision logic executed by NexoAI from application initialization through dual-mode routing (Text/Multimodal Chat vs Diffusion Image Synthesis) and persistent history updates.'),
          imgFig4,
          figureCaption('Figure 4: End-to-End User Request & Synthesis Flowchart'),

          subHeading('Advantages'),
          bullet('Zero frontend build overhead: Runs cleanly using native HTML5, CSS3, and ES6+ modules with sub-second startup.', ''),
          bullet('Credential isolation: Server .env keeps GEMINI_API_KEY private; optional user keys remain isolated in tab sessionStorage.', ''),
          bullet('Adaptive typewriter streaming & abort: Delivers smooth ~18ms character pacing with immediate upstream AbortSignal cancellation.', ''),
          bullet('Unified multimodal experience: Combines coding/study personas, live Google Search, PDF/photo analysis, and FLUX.1 art generation in one thread.', ''),
          bullet('Security & quota resilience: Defends against XSS, IP flooding, malformed payloads, and localStorage quota errors automatically.', ''),

          // ---------------- 07. TECHNOLOGIES USED ----------------
          chapterHeading('07. Technologies Used'),
          p([
            { text: 'Frontend – HTML5, CSS3, and ES6+ JavaScript: ', bold: true },
            { text: 'public/index.html defines the semantic layout, persona selector, attachment pills, image mode bar, and modals. public/css/themes.css, style.css, and responsive.css implement glassmorphism floating bars, responsive mobile drawers, and reduced-motion accessibility. Modular scripts under public/js/ manage state, SSE streaming, Markdown parsing, and localStorage archives [4], [5], [7].' }
          ]),
          p([
            { text: 'Backend – Node.js and Express.js: ', bold: true },
            { text: 'server.js initializes Express (4.21.2), configures trusted proxy and CORS policies, parses JSON payloads up to 25MB (for PDF/image attachments), serves public/, and mounts API routers under /api/chat and /api/image [2], [3].' }
          ]),
          p([
            { text: 'AI SDK, Image Pipeline & Configuration: ', bold: true },
            { text: 'package.json declares @google/genai (3.6.1), express (4.21.2), dotenv (16.4.7), cors (2.8.5), and sharp (0.35.5) [1]. gemini.js defaults to gemini-2.5-flash with automatic fallback to gemini-3.5-flash-lite, while image.js connects to FLUX.1 diffusion and uses Sharp to crop watermark padding cleanly. Development and verification use Visual Studio Code, Node.js v18+ test runner (node --test), and modern browsers.' }
          ]),

          subHeading('Requirement Specification'),
          createStyledTable(
            ['Category', 'Component', 'Requirement'],
            [
              ['Hardware', 'Processor', 'Dual-core or quad-core x86_64 processor (Intel Core i5 or equivalent recommended)'],
              ['Hardware', 'RAM', '4 GB minimum; 8 GB or above recommended for browser, Node runtime & image buffers'],
              ['Hardware', 'Storage', 'Disk space for source files and node_modules dependencies (~150 MB)'],
              ['Hardware', 'Network', 'Active internet connection for Google Gemini API and FLUX.1 diffusion synthesis'],
              ['Software', 'Operating System', 'Windows 10/11, macOS, or Linux'],
              ['Software', 'Runtime & Dependencies', 'Node.js v18+ with express, @google/genai, sharp, cors, and dotenv'],
              ['Software', 'AI Credential', 'Valid GEMINI_API_KEY in server .env file (plus optional POLLINATIONS_API_KEY)'],
              ['Software', 'Tools', 'Code editor (VS Code), terminal shell, and modern web browser']
            ],
            [18, 28, 54]
          ),
          figureCaption('Table 4: Hardware and software requirements'),

          // ---------------- 08. IMPLEMENTATION ----------------
          chapterHeading('08. Implementation'),
          p('The codebase is cleanly organized into server.js, package.json, .env.example, public/ (assets, css, js, index.html), server/ (routes, services, middleware), and test/ (6 automated test suites). Executing npm start runs node server.js on http://localhost:3000.'),

          subHeading('Server Streaming, Validation & Error Handling'),
          p('In server/routes/chat.js, POST /api/chat applies a 60 req/min rate limiter and validateChatRequest (checking role sequences, message lengths up to 30,000 chars, attachment sizes up to 25MB, model regex, and maxTurns bounds). It configures SSE headers (text/event-stream, Cache-Control: no-cache, no-transform) and wires res.on("close") to an AbortController passed directly into the @google/genai SDK config. On temporary 503 overload errors before streaming starts, gemini.js automatically falls back to gemini-3.5-flash-lite. Similarly, POST /api/image/generate applies a 20 req/min limiter and validateImageRequest before fetching FLUX.1 buffers cropped via Sharp.'),

          subHeading('Client Chat Management, Streaming & Multimodal UI'),
          p('In public/js/history.js, conversations persist under nexo_conversations in localStorage with automatic pruning of untouched empty chats and QuotaExceededError recovery. Users can pin chats, search keywords in real time, rename inline, export as JSON or TXT, and import validated archives (≤2MB). During streaming, chat.js drains SSE tokens at ~18ms intervals through MarkdownRenderer, which escapes HTML entities, validates link protocols, and builds dark syntax-highlighted code cards with a 1-click Copy Code button. Figure 5 and Figure 6 show live browser captures of NexoAI running on http://localhost:3000/.'),

          imgFig5,
          figureCaption('Figure 5: Welcome screen, persona selector, and sidebar chat management view on http://localhost:3000/'),

          imgFig6,
          figureCaption('Figure 6: Multi-turn conversation, context recall, and syntax-highlighted code card in browser'),

          // ---------------- 09. TESTING AND EVALUATION ----------------
          chapterHeading('09. Testing and Evaluation'),
          p('NexoAI was verified using both automated unit/integration test suites (61 tests via npm test using Node.js node --test, all passing in ~5 seconds) and live end-to-end browser execution on http://localhost:3000/.'),

          createStyledTable(
            ['Test ID', 'Input / Action', 'Expected Behavior', 'Observed Result'],
            [
              ['TC-01', 'Send a prompt via POST /api/chat', 'Server validates schema, streams Gemini chunks over SSE, and completes cleanly on done:true', 'Pass — Real-time SSE stream and ~18ms typewriter rendering succeeded'],
              ['TC-02', 'Pin, rename, search, and delete chats', 'Pinned chats sort first; search filters titles/messages; inline rename and delete persist', 'Pass — Sidebar grouping and localStorage state updated accurately'],
              ['TC-03', 'Multi-turn context recall follow-up', 'Prior turns sent in payload so model recalls earlier phrase ("Quantum Phoenix 2026")', 'Pass — Context retained and reflected in JavaScript code card (Figure 6)'],
              ['TC-04', 'Click Stop button mid-stream', 'AbortController aborts fetch and upstream SDK; partial response is preserved cleanly', 'Pass — Generation stopped immediately without orphaned errors'],
              ['TC-05', 'Send /image prompt or toggle Image Mode', 'validateImageRequest checks ratio/style; FLUX.1 returns cropped JPEG in image card', 'Pass — Rendered interactive card with Lightbox zoom and HD download'],
              ['TC-06', 'Malicious Markdown & XSS payloads', 'HTML tags escaped; dangerous javascript:/data: URLs neutralized; code blocks isolated', 'Pass — 11 Markdown & XSS tests passed with zero script execution'],
              ['TC-07', 'Exceed IP rate limit or invalid payload', 'Rate limiter returns HTTP 429 with Retry-After; schema validator returns HTTP 400', 'Pass — Verified across 24 middleware unit tests in rateLimit & validateChat'],
              ['TC-08', 'Abrupt SSE drop & import size >2MB', 'SSE parser throws incomplete stream error; history import rejects >2MB or bad JSON', 'Pass — Verified cleanly in streaming.test.js and history.test.js']
            ],
            [11, 27, 34, 28]
          ),
          figureCaption('Table 5: Functional and automated test cases'),

          p([
            { text: 'Evaluation Note: ', bold: true },
            { text: 'Automated verification covers 61 deterministic unit and integration assertions across ChatHistoryManager, MarkdownRenderer, createRateLimiter, SSE stream parsing, validateChatRequest, and validateImageRequest, supplemented by live browser UI verification.' }
          ]),

          // ---------------- 10. RESULTS AND DISCUSSION ----------------
          chapterHeading('10. Results and Discussion'),
          p('The NexoAI prototype operates reliably end-to-end on http://localhost:3000, uniting Google Gemini 2.5 Flash text/multimodal reasoning with FLUX.1 diffusion image synthesis. Multi-turn conversations retain context accurately across turns, sidebar controls organize chats chronologically with instant search and export/import, and all 61 automated test assertions pass consistently.'),

          subHeading('Key Findings'),
          bullet('Buffering bursty SSE tokens into an ~18ms client typewriter queue with AbortController cancellation significantly improves reading comfort and user control.', 'Paced SSE with AbortController improves UX: '),
          bullet('Isolating GEMINI_API_KEY inside server .env and isolating optional user keys inside tab sessionStorage prevents credential leakage in shared browsers.', 'Server & session isolation secures secrets: '),
          bullet('Validating all chat/image schemas, escaping HTML entities, and enforcing sliding-window rate limits protects server stability without slowing valid traffic.', 'Defense-in-depth middleware prevents abuse: '),
          bullet('Auto-pruning untouched empty sessions and oldest unpinned chats on QuotaExceededError keeps browser persistence dependable.', 'Quota-resilient storage prevents data loss: '),

          subHeading('Limitations'),
          bullet('Local prototype design: Operates without user accounts, server-side database storage, or distributed Redis rate limiting.', 'Local prototype scope: '),
          bullet('Browser-bound storage: Chat history lives inside the active browser origin\'s localStorage.', 'Browser-bound persistence: '),
          bullet('External API dependency: Requires active internet access, valid Gemini API quota, and upstream Pollinations FLUX.1 availability.', 'External service dependency: '),

          subHeading('Project Link'),
          p([
            { text: 'Repository: ', bold: true },
            { text: 'https://github.com/gitgaurav-web/NexoAi.git (Local prototype deployment at http://localhost:3000)' }
          ]),

          // ---------------- 11. CONCLUSION ----------------
          chapterHeading('11. Conclusion'),
          p('NexoAI demonstrates a complete, production-inspired multi-modal AI web application built cleanly with Node.js, Express, vanilla HTML5/CSS3/ES6+ JavaScript, the Google Gemini API, and FLUX.1 diffusion synthesis. It delivers smooth SSE streaming with immediate abort control, multi-turn context recall, multimodal PDF/photo analysis, customizable AI image generation, syntax-highlighted code cards, and resilient localStorage chat management.'),
          p('By combining lightweight zero-framework frontend engineering with strong backend validation, rate limiting, and 61 automated tests, NexoAI provides a solid, maintainable foundation for academic presentation and future cloud expansion.'),

          subHeading('Future Work'),
          bullet('Add optional encrypted server-side persistence and user authentication (e.g., PostgreSQL / OAuth) for cross-device history sync.', ''),
          bullet('Deploy to a production cloud platform over HTTPS backed by Redis distributed rate limiting.', ''),
          bullet('Integrate Web Speech API (Speech-to-Text and Text-to-Speech) for hands-free voice interactions.', ''),
          bullet('Expand client-side image tooling with prompt inpainting, variations, and side-by-side comparison.', ''),

          // ---------------- 12. REFERENCES ----------------
          chapterHeading('12. References'),
          numberedItem(1, '', 'Google, "Gemini API Documentation & Google Gen AI SDK (@google/genai)," Google AI for Developers. Available: https://ai.google.dev/gemini-api/docs'),
          numberedItem(2, '', 'Node.js Foundation, "Node.js Documentation," OpenJS Foundation. Available: https://nodejs.org/docs/'),
          numberedItem(3, '', 'Black Forest Labs, "FLUX.1 Text-to-Image Diffusion Models," Technical Overview. Available: https://blackforestlabs.ai/'),
          numberedItem(4, '', 'Express.js, "Express 4.x API Reference." Available: https://expressjs.com/'),
          numberedItem(5, '', 'MDN Web Docs, "Server-Sent Events (Using server-sent events) & Streams API." Available: https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events'),
          numberedItem(6, '', 'MDN Web Docs, "Window.localStorage & Window.sessionStorage." Available: https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage'),
          numberedItem(7, '', 'MDN Web Docs, "HTML5, CSS3 & ES6+ JavaScript Reference." Available: https://developer.mozilla.org/en-US/docs/Web/JavaScript'),
          numberedItem(8, '', 'Vaswani, A. et al., "Attention Is All You Need," Advances in Neural Information Processing Systems (NeurIPS), 2017.'),

          // ---------------- 13. APPENDIX – PROJECT DETAILS ----------------
          chapterHeading('13. Appendix – Project Details'),
          createStyledTable(
            ['Field', 'Details'],
            [
              ['Project Title', 'NexoAI — Full-Stack Multi-Modal Conversational AI & Diffusion Image Chatbot'],
              ['Student Name', 'Gaurav'],
              ['USN', '[Enter Your USN]'],
              ['Course & Semester', 'Artificial Intelligence (BCS515B) — 5th Semester / 3rd Year'],
              ['Department', 'Computer Science and Engineering'],
              ['Guide / Supervisor', 'Dr. Karthika K'],
              ['Institution', 'Sri Sairam College of Engineering'],
              ['Primary Technologies', 'HTML5, CSS3, ES6+ JavaScript, Node.js, Express, @google/genai, Sharp, dotenv'],
              ['AI & Diffusion Models', 'gemini-2.5-flash (fallback: gemini-3.5-flash-lite) & FLUX.1 Diffusion Engine'],
              ['Automated Test Coverage', '61 Unit & Integration Tests across 12 suites (100% Pass via npm test)'],
              ['GitHub Repository', 'https://github.com/gitgaurav-web/NexoAi'],
              ['Date of Submission', '06/12/2026']
            ],
            [28, 72]
          ),
          figureCaption('Table 6: Appendix – Project summary details')
        ]
      }
    ]
  });

  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync('e:/chatbot/NexoAI_Project_Report_Final.docx', buffer);
  console.log('Successfully generated NexoAI_Project_Report_Final.docx! Size:', buffer.length, 'bytes');
  try {
    fs.writeFileSync('e:/chatbot/NexoAI_College_Project_Report.docx', buffer);
    console.log('Also updated NexoAI_College_Project_Report.docx');
  } catch (e) {
    console.log('Note: NexoAI_College_Project_Report.docx is currently open in another app, so saved to NexoAI_Project_Report_Final.docx');
  }
}

buildReport().catch(err => {
  console.error('Error building Word report:', err);
  process.exit(1);
});
