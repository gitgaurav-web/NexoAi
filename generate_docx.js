import fs from 'node:fs';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  HeadingLevel,
  BorderStyle,
  Header,
  Footer,
  PageNumber,
  PageBreak,
  ShadingType
} from 'docx';

const FONT_FAMILY = 'Times New Roman';
const COLOR_PRIMARY = '000000';
const COLOR_MUTED = '333333';

function p(text, options = {}) {
  return new Paragraph({
    alignment: options.alignment || AlignmentType.JUSTIFIED,
    spacing: {
      before: options.before !== undefined ? options.before : 100,
      after: options.after !== undefined ? options.after : 120,
      line: 280
    },
    children: [
      new TextRun({
        text,
        font: FONT_FAMILY,
        size: options.size || 23, // 11.5pt
        bold: options.bold || false,
        italics: options.italics || false,
        underline: options.underline ? {} : undefined,
        color: options.color || COLOR_PRIMARY
      })
    ]
  });
}

function bullet(text, boldPrefix = '') {
  const children = [];
  if (boldPrefix) {
    children.push(
      new TextRun({
        text: boldPrefix,
        font: FONT_FAMILY,
        size: 23,
        bold: true,
        color: COLOR_PRIMARY
      })
    );
  }
  children.push(
    new TextRun({
      text,
      font: FONT_FAMILY,
      size: 23,
      color: COLOR_PRIMARY
    })
  );

  return new Paragraph({
    bullet: { level: 0 },
    alignment: AlignmentType.JUSTIFIED,
    spacing: { before: 50, after: 80, line: 260 },
    children
  });
}

function chapterTitle(title) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    alignment: AlignmentType.LEFT,
    spacing: { before: 180, after: 200 },
    children: [
      new TextRun({
        text: title,
        font: FONT_FAMILY,
        size: 30, // 15pt
        bold: true,
        underline: {},
        color: COLOR_PRIMARY
      })
    ]
  });
}

function sectionTitle(title) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    alignment: AlignmentType.LEFT,
    spacing: { before: 180, after: 120 },
    children: [
      new TextRun({
        text: title,
        font: FONT_FAMILY,
        size: 25, // 12.5pt
        bold: true,
        color: COLOR_PRIMARY
      })
    ]
  });
}

function subSectionTitle(title) {
  return new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { before: 140, after: 80 },
    children: [
      new TextRun({
        text: title,
        font: FONT_FAMILY,
        size: 23, // 11.5pt
        bold: true,
        italics: true,
        color: COLOR_PRIMARY
      })
    ]
  });
}

function caption(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 140, after: 100 },
    children: [
      new TextRun({
        text,
        font: FONT_FAMILY,
        size: 21, // 10.5pt
        bold: true,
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
  top: { style: BorderStyle.SINGLE, size: 4, color: '444444' },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: '444444' },
  left: { style: BorderStyle.SINGLE, size: 4, color: '444444' },
  right: { style: BorderStyle.SINGLE, size: 4, color: '444444' },
  insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: '666666' },
  insideVertical: { style: BorderStyle.SINGLE, size: 4, color: '666666' }
};

function createReportTable(headers, rows, colWidthPercents = []) {
  const tableRows = [];

  // Header row
  const headerCells = headers.map((h, i) => {
    return new TableCell({
      width: colWidthPercents[i]
        ? { size: colWidthPercents[i], type: WidthType.PERCENTAGE }
        : undefined,
      shading: {
        fill: 'E6E6E6',
        type: ShadingType.CLEAR
      },
      margins: { top: 120, bottom: 120, left: 140, right: 140 },
      children: [
        new Paragraph({
          alignment: i === 0 || i === headers.length - 1 ? AlignmentType.CENTER : AlignmentType.LEFT,
          spacing: { before: 40, after: 40 },
          children: [
            new TextRun({
              text: h,
              font: FONT_FAMILY,
              size: 21,
              bold: true,
              color: '000000'
            })
          ]
        })
      ]
    });
  });
  tableRows.push(new TableRow({ children: headerCells, tableHeader: true }));

  // Data rows
  for (const row of rows) {
    const rowCells = row.map((cellText, i) => {
      return new TableCell({
        width: colWidthPercents[i]
          ? { size: colWidthPercents[i], type: WidthType.PERCENTAGE }
          : undefined,
        margins: { top: 100, bottom: 100, left: 140, right: 140 },
        children: [
          new Paragraph({
            alignment: i === 0 && cellText.length <= 6 ? AlignmentType.CENTER : AlignmentType.LEFT,
            spacing: { before: 30, after: 30 },
            children: [
              new TextRun({
                text: String(cellText),
                font: FONT_FAMILY,
                size: 21,
                color: '111111'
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

// Build the document
const doc = new Document({
  creator: 'GAURAV',
  title: 'NexoAI – College Project Report',
  description: 'AI-Powered Multi-Modal Conversational & Diffusion Synthesis Chatbot',
  styles: {
    default: {
      document: {
        run: {
          font: FONT_FAMILY,
          size: 23,
          color: COLOR_PRIMARY
        }
      }
    }
  },
  sections: [
    // ----------------------------------------------------
    // SECTION 1: COVER PAGE (No headers/footers)
    // ----------------------------------------------------
    {
      properties: {
        page: {
          size: { width: 11906, height: 16838 }, // A4
          margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
        }
      },
      children: [
        p('COLLEGE OF ENGINEERING & TECHNOLOGY', { alignment: AlignmentType.CENTER, bold: true, size: 26, before: 300, after: 60 }),
        p('DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING', { alignment: AlignmentType.CENTER, bold: true, size: 25, before: 60, after: 500 }),

        p('ARTIFICIAL INTELLIGENCE & ENGINEERING ACTIVITY', { alignment: AlignmentType.CENTER, bold: true, size: 26, before: 300, after: 600 }),

        p('NEXOAI', { alignment: AlignmentType.CENTER, bold: true, size: 38, before: 400, after: 120 }),
        p('AI-POWERED MULTI-MODAL CONVERSATIONAL & DIFFUSION ARTWORK SYNTHESIS CHATBOT', { alignment: AlignmentType.CENTER, bold: true, size: 24, before: 60, after: 1800 }),

        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: {
            top: { style: BorderStyle.NONE },
            bottom: { style: BorderStyle.NONE },
            left: { style: BorderStyle.NONE },
            right: { style: BorderStyle.NONE },
            insideHorizontal: { style: BorderStyle.NONE },
            insideVertical: { style: BorderStyle.NONE }
          },
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  width: { size: 50, type: WidthType.PERCENTAGE },
                  children: [
                    p('Submitted by:', { bold: true, size: 22, before: 0, after: 60 }),
                    p('GAURAV', { bold: true, size: 24, before: 60, after: 40 }),
                    p('USN: 1SB24CS071', { size: 22, before: 40, after: 0 })
                  ]
                }),
                new TableCell({
                  width: { size: 50, type: WidthType.PERCENTAGE },
                  children: [
                    p('Guide / Supervisor:', { alignment: AlignmentType.RIGHT, bold: true, size: 22, before: 0, after: 60 }),
                    p('Dr. KARTHIKA', { alignment: AlignmentType.RIGHT, bold: true, size: 24, before: 60, after: 40 }),
                    p('Assistant Professor, Dept. of CSE', { alignment: AlignmentType.RIGHT, size: 22, before: 40, after: 0 })
                  ]
                })
              ]
            })
          ]
        }),

        p('Date of Submission: 30/11/2026', { alignment: AlignmentType.LEFT, bold: true, size: 22, before: 800, after: 0 })
      ]
    },

    // ----------------------------------------------------
    // SECTION 2: REPORT BODY (With Page Numbers & Footer)
    // ----------------------------------------------------
    {
      properties: {
        page: {
          size: { width: 11906, height: 16838 }, // A4
          margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
        }
      },
      footers: {
        default: new Footer({
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({
                  text: 'Page | ',
                  font: FONT_FAMILY,
                  size: 19,
                  bold: true
                }),
                new TextRun({
                  children: [PageNumber.CURRENT],
                  font: FONT_FAMILY,
                  size: 19,
                  bold: true
                }),
                new TextRun({
                  text: '                                                                                GAURAV',
                  font: FONT_FAMILY,
                  size: 19,
                  bold: true
                })
              ]
            })
          ]
        })
      },
      children: [
        // ---------------- PAGE 2: TABLE OF CONTENT ----------------
        chapterTitle('Table of Content'),
        createReportTable(
          ['Sl. No', 'Title', 'Page No'],
          [
            ['–', 'Acknowledgement', '–'],
            ['–', 'List of Figures and Tables', '–'],
            ['01', 'Abstract', '1'],
            ['02', 'Introduction', '2'],
            ['03', 'Problem Statement', '3'],
            ['04', 'Objectives', '4'],
            ['05', 'Literature Review', '5'],
            ['06', 'System Design', '6'],
            ['07', 'Technologies Used', '9'],
            ['08', 'Implementation', '10'],
            ['09', 'Testing and Evaluation', '11'],
            ['10', 'Results and Discussion', '12'],
            ['11', 'Conclusion', '13'],
            ['12', 'References', '14'],
            ['13', 'Appendix – Project Details', '15']
          ],
          [15, 70, 15]
        ),

        pageBreak(),

        // ---------------- PAGE 3: ACKNOWLEDGEMENT ----------------
        chapterTitle('Acknowledgement'),
        p('I would like to express my sincere gratitude to everyone who supported me in successfully planning, designing, and developing NexoAI.'),
        p('I am deeply thankful to my project guide, Dr. Karthika, for her continuous guidance, encouragement, technical insights, and valuable suggestions throughout the lifecycle of this project. Her expertise helped streamline the application architecture and deepen my understanding of state-of-the-art Generative Artificial Intelligence and diffusion model integrations.'),
        p('I also extend my sincere gratitude to the Department of Computer Science and Engineering and the institution for providing an inspiring learning environment, high-speed computational resources, and the opportunity to investigate practical applications of modern artificial intelligence.'),
        p('I acknowledge the global open-source community and the engineering teams behind the core technologies utilized in this project, particularly Node.js, Express.js, Google Gemini (@google/genai), FLUX.1 Diffusion Engine, and standard modern web technologies (HTML5, CSS3, and ES6+ JavaScript).'),
        p('Finally, I express my heartfelt gratitude to my family, peers, and friends who encouraged me through every stage of coding, testing, debugging, and documenting NexoAI.'),
        p('GAURAV', { alignment: AlignmentType.RIGHT, bold: true, size: 23, before: 600, after: 20 }),
        p('Department of Computer Science and Engineering', { alignment: AlignmentType.RIGHT, size: 21, before: 0, after: 0 }),

        pageBreak(),

        // ---------------- PAGE 4: LIST OF FIGURES AND TABLES ----------------
        chapterTitle('List of Figures and Tables'),
        sectionTitle('List of Figures'),
        createReportTable(
          ['Figure', 'Title', 'Section'],
          [
            ['1', 'High-level architecture of NexoAI', '06. System Design'],
            ['2', 'DFD Level 0 – Context Diagram', '06. System Design'],
            ['3', 'DFD Level 1 – Interaction & Synthesis Flow', '06. System Design'],
            ['4', 'Illustrative multi-modal conversational interaction', '08. Implementation']
          ],
          [15, 55, 30]
        ),

        sectionTitle('List of Tables'),
        createReportTable(
          ['Table', 'Title', 'Section'],
          [
            ['1', 'User conversational & synthesis requirements with examples', '03. Problem Statement'],
            ['2', 'Comparison of conversational & multi-modal approaches', '05. Literature Review'],
            ['3', 'Architectural modules of NexoAI', '06. System Design'],
            ['4', 'Hardware and software requirements specification', '07. Technologies Used'],
            ['5', 'Functional test cases and verification results', '09. Testing and Evaluation']
          ],
          [15, 55, 30]
        ),

        pageBreak(),

        // ---------------- PAGE 5: 01. ABSTRACT ----------------
        chapterTitle('01. Abstract'),
        p('Modern human-computer interaction is evolving rapidly beyond static request-response interfaces toward fluid, multi-modal conversational intelligence. Traditional web chatbots frequently suffer from unbuffered token latency, monolithic network requests that freeze user interfaces, lack of immediate client-side cancellation, exposure of confidential provider API keys in browser runtimes, and an inability to dynamically synthesize visual artwork alongside conversational text.'),
        p('NexoAI is an advanced, production-grade, full-stack multi-modal conversational chatbot designed to deliver real-time intelligent reasoning, code generation, and diffusion-based AI image synthesis within an intuitive, ChatGPT-inspired user interface. Powered by the official Google Gemini API (utilizing the high-speed gemini-2.5-flash model) and the cutting-edge FLUX.1 Diffusion Engine, NexoAI provides human-like dialogue alongside rich visual generation.'),
        p('The system is engineered using a decoupled, privacy-focused architecture: the frontend is constructed purely with vanilla HTML5, CSS3, and ES6+ JavaScript modules without heavy third-party framework dependencies, while the backend leverages a secure Node.js and Express.js runtime. Real-time token streaming is implemented via HTTP Server-Sent Events (SSE) paired with an adaptive client-side typewriter pacing buffer (~18ms interval), eliminating erratic token bursts and providing an organic typing experience. The application features a dedicated Image Mode bar offering multiple aspect ratios (1:1, 16:9, 9:16, 4:3, 3:4) and curated art styles (Cinematic, Photorealistic, Anime, Digital Art, Cyberpunk, and Minimalist).'),
        p('Furthermore, NexoAI integrates sliding-window IP rate limiting, server-side payload schema validation, LocalStorage quota-resilient multi-chat history persistence, strict XSS sanitization, dark syntax-highlighted code cards, and a comprehensive test suite of 54 automated verification tests. The result is a robust, responsive, and secure artificial intelligence platform suitable for academic demonstration and real-world deployment.'),
        p('Keywords: Artificial Intelligence, Multi-Modal Chatbot, Google Gemini API, FLUX.1 Diffusion Engine, Server-Sent Events (SSE), Typewriter Pacing, Node.js, Express.js, Rate Limiting, LocalStorage Persistence.', { bold: true, before: 200 }),

        pageBreak(),

        // ---------------- PAGE 6: 02. INTRODUCTION ----------------
        chapterTitle('02. Introduction'),
        p('The field of Natural Language Processing (NLP) and Artificial Intelligence has witnessed a historic paradigm shift with the emergence of Large Language Models (LLMs) and Latent Diffusion Models (LDMs). Users across engineering, academic, and creative domains now expect conversational systems that can reason across multi-turn contexts, produce syntax-highlighted software code, explain abstract concepts, and synthesize high-resolution imagery directly from descriptive natural language prompts.'),
        sectionTitle('Motivation'),
        p('Despite significant advancements in cloud-based foundation models, constructing a performant, consumer-friendly web application involves substantial engineering challenges. Typical web chat implementations exhibit several shortcomings:'),
        bullet('Many applications wait for the entire completion before rendering, or suffer from abrupt token flashes that cause optical strain.', 'Inadequate Streaming Experience: '),
        bullet('Storing provider API credentials within browser client code or unencrypted client storage poses critical security risks.', 'Client-Side Vulnerabilities: '),
        bullet('Most implementations are strictly limited to text or require switching between disparate web tools for image generation and code development.', 'Siloed Modalities: '),
        bullet('Users lose previous conversations upon browser refresh unless cumbersome cloud database authentications are forced.', 'Lack of Local History & Session Portability: '),
        p('The motivation behind NexoAI is to engineer an accessible, unified, and aesthetically refined platform that resolves these bottlenecks by combining real-time LLM inference, adaptive pacing, diffusion-based artwork synthesis, and client-side history preservation within a zero-bloat architecture.'),
        sectionTitle('Overview of the Project'),
        p('NexoAI is implemented as a full-stack web application featuring an Express.js backend and an ES6+ modular frontend. The conversational interface communicates with Google Gemini through a streaming SSE pipeline, while visual artwork requests are processed through the FLUX.1 diffusion synthesis pipeline. Users can navigate chat history grouped chronologically, toggle light/dark/system themes, inspect syntax-highlighted code cards with one-click copy, and preview generated artwork in a responsive fullscreen lightbox.'),

        pageBreak(),

        // ---------------- PAGE 7: 03. PROBLEM STATEMENT ----------------
        chapterTitle('03. Problem Statement'),
        p('Traditional user search interfaces and legacy chatbot systems rely heavily on rigid keyword matching, structured database queries, or synchronous HTTP polling. When users attempt to express complex, multi-turn reasoning requests, conceptual programming questions, or artistic visual ideas, keyword-based search fails to comprehend semantic intent or emotional context.'),
        p('Furthermore, standard generative AI web interfaces often lack granular control over aspect ratios and image styles, require costly enterprise cloud subscriptions, and fail to provide responsive cancellation mechanisms when a generation goes off-topic. In educational and developer workflows, raw markdown code is frequently rendered poorly without copy utilities, resulting in user frustration.'),
        p('Hence, the primary problem addressed in this project is: How to design and implement a secure, responsive, full-stack multi-modal chatbot that integrates real-time streaming language intelligence with customizable diffusion artwork synthesis while maintaining data security, input rate limiting, and persistent client-side conversation management.', { bold: true, before: 140, after: 140 }),
        caption('Table 1: User conversational & synthesis requirements with examples'),
        createReportTable(
          ['User Requirement', 'Example Natural-Language Request', 'NexoAI Technical Handling'],
          [
            ['Real-Time Technical Guidance', '"Explain how debouncing works in JavaScript and provide clean code with comments."', 'SSE token streaming via Gemini API; rendered in dark syntax card with copy action.'],
            ['Interactive AI Artwork Synthesis', '"/image A futuristic cybernetic neon lotus flower floating in dark water, cinematic."', 'FLUX.1 diffusion engine synthesis with aspect ratio and style enhancements.'],
            ['Multi-Turn Follow-Up Refinement', '"Now rewrite that previous code snippet in TypeScript using strict generic types."', 'Context memory history passed to backend; model refines prior response seamlessly.'],
            ['Immediate Generation Abort', 'User presses "Stop" button mid-generation.', 'AbortController triggers upstream abort signal; partial response preserved cleanly.'],
            ['Session & Artwork Portability', 'User refreshes tab or returns days later.', 'LocalStorage restores grouped chats, generated image data URIs, and user preferences.']
          ],
          [25, 45, 30]
        ),

        pageBreak(),

        // ---------------- PAGE 8: 04. OBJECTIVES ----------------
        chapterTitle('04. Objectives'),
        p('The primary objective of this project is to research, design, develop, and evaluate NexoAI, a full-stack, multi-modal conversational chatbot capable of real-time natural language reasoning and high-resolution diffusion artwork generation.'),
        sectionTitle('Specific Objectives'),
        bullet('To develop a responsive, floating web chat interface featuring auto-expanding inputs, dynamic welcome screens, prompt suggestion cards, and dark/light/system theme adaptation.', '1. '),
        bullet('To integrate the official Google Gemini SDK (gemini-2.5-flash) for low-latency reasoning and multi-turn conversational memory.', '2. '),
        bullet('To implement an HTTP Server-Sent Events (SSE) streaming pipeline coupled with an adaptive client-side typewriter buffer (~18ms interval) for fluid response delivery.', '3. '),
        bullet('To incorporate an AI image synthesis subsystem utilizing the FLUX.1 diffusion engine supporting five aspect ratios (1:1, 16:9, 9:16, 4:3, 3:4) and multiple artistic styles.', '4. '),
        bullet('To enforce enterprise-grade security protocols, including sliding-window IP rate limiting, server-side payload validation, XSS escaping, and safe server-side .env key management.', '5. '),
        bullet('To build a client-side multi-chat history manager supporting chronological grouping, real-time search, JSON/TXT export/import, and automatic storage quota management.', '6. '),
        sectionTitle('Scope of the Project'),
        subSectionTitle('In Scope'),
        bullet('Real-time bidirectional conversational workflows with context retention up to configured turn limits.'),
        bullet('High-resolution AI image synthesis, shimmer skeleton loading states, fullscreen lightbox preview, and 1-click HD downloads.'),
        bullet('Custom Markdown rendering supporting code blocks, tables, bold/italics, and secure link navigation.'),
        bullet('Unit and integration test suites validating middleware, parsers, and controllers.'),
        subSectionTitle('Out of Scope & Limitations'),
        bullet('Centralized multi-user cloud authentication in the prototype; data resides securely in browser storage.'),
        bullet('Local fine-tuning of multi-billion parameter foundation weights directly on consumer client hardware.'),
        bullet('Voice speech-to-text recognition hardware peripherals (planned for future releases).'),

        pageBreak(),

        // ---------------- PAGE 9: 05. LITERATURE REVIEW ----------------
        chapterTitle('05. Literature Review / Background Study'),
        p('This chapter surveys foundational literature in conversational artificial intelligence, real-time token transmission protocols, and latent diffusion architectures that informed the engineering of NexoAI.'),
        sectionTitle('Conversational AI and Large Language Models'),
        p('Modern conversational intelligence is anchored upon Transformer architectures and self-attention mechanisms originally formalized by Vaswani et al. (2017). Models such as Google Gemini leverage massive pre-training on diverse multimodal corpora to interpret context, follow intricate system instructions, and generate syntactically sound code and reasoning. In conversational chatbots, maintaining multi-turn context without exceeding token windows or incurring prohibitive latency requires strict payload truncation and sliding context limits.'),
        sectionTitle('Streaming Protocols: Server-Sent Events vs WebSockets'),
        p('LLMs generate output sequentially in tokens. Waiting for full response generation introduces perceived latencies of 5–15 seconds. While WebSockets provide bidirectional full-duplex communication, they introduce stateful connection overhead. Server-Sent Events (SSE) operate over standard HTTP/1.1 or HTTP/2 connections, utilizing unidirectional text streaming (text/event-stream). SSE is natively supported by modern browsers via the Streams API and offers automatic reconnection and lower proxy overhead, making it the superior architectural choice for unidirectional AI response delivery.'),
        sectionTitle('Latent Diffusion Models for Image Synthesis'),
        p('Text-to-image synthesis has transitioned from Generative Adversarial Networks (GANs) to Diffusion Models, which iteratively denoise Gaussian noise conditioned on text embeddings. FLUX.1 represents a premier modern diffusion architecture offering superior prompt adherence, photorealistic lighting, and rapid synthesis. Conditioning prompts with curated stylistic modifiers and mapping pixel dimensions to exact aspect ratios ensures aesthetic consistency without paid enterprise dependencies.'),
        caption('Table 2: Comparison of common conversational & generative approaches'),
        createReportTable(
          ['Approach', 'Primary Purpose', 'Key Limitations', 'NexoAI Architecture'],
          [
            ['Static Polling Chatbot', 'Batch Q&A interaction', 'High latency; freezes UI; no progressive feedback', 'SSE streaming + typewriter pacing'],
            ['Client-Side API Integration', 'Direct browser SDK calls', 'Exposes API keys in DevTools; vulnerable to theft', 'Secure backend proxy with .env isolation'],
            ['Text-Only Chat Assistant', 'Dialogue and answering', 'Cannot produce visual graphics or concept art', 'Unified FLUX.1 diffusion synthesis'],
            ['Heavy SPA Frameworks', 'React/Angular applications', 'Massive bundle sizes (>5MB); slow mobile startup', 'Vanilla HTML/CSS/ES6+ (<50KB footprint)']
          ],
          [20, 25, 30, 25]
        ),

        pageBreak(),

        // ---------------- PAGE 10: 06. SYSTEM DESIGN ----------------
        chapterTitle('06. System Design'),
        sectionTitle('System Architecture'),
        p('NexoAI follows a high-performance, decoupled client-server architecture. The browser client is responsible for DOM rendering, theme switching, input debouncing, typewriter buffering, and LocalStorage persistence. The Express.js backend acts as an authenticated security gateway that verifies input schemas, enforces rate limits, manages API keys, and routes requests to Google Gemini or the FLUX.1 diffusion engine.'),
        caption('Figure 1: High-level architecture of NexoAI (Client-Server Pipeline)'),
        p('[ Web Client: HTML5 / CSS3 / ES6+ JS ] <===(HTTP / SSE)===> [ Express.js Backend: Validation & RateLimiter ]\n                                                          |                     |\n                                               [ Google Gemini 2.5 Flash ]   [ FLUX.1 Diffusion ]', { alignment: AlignmentType.CENTER, bold: true, size: 20 }),
        sectionTitle('Workflow Stages'),
        bullet('User submits prompt or toggles Image Mode (Alt+I). Input intent router identifies whether prompt is text reasoning or visual synthesis.', 'Stage 1 – User Input & Intent Detection: '),
        bullet('Frontend verifies prompt validity, clears textarea, renders user bubble, and mounts an assistant placeholder (typing cursor or shimmer skeleton).', 'Stage 2 – Client Validation & Placeholder Insertion: '),
        bullet('Backend receives payload, validates schema via middleware, enforces sliding-window rate limit, and authorizes request.', 'Stage 3 – Secure Server Routing: '),
        bullet('Express service streams tokens from Gemini via SSE or fetches binary diffusion buffer from FLUX.1.', 'Stage 4 – AI Model Processing: '),
        bullet('Client drains token queue smoothly (~18ms interval) with syntax-highlighted code cards or renders responsive image card.', 'Stage 5 – Typewriter Pacing & DOM Rendering: '),
        caption('Table 3: Architectural modules of NexoAI'),
        createReportTable(
          ['Module Name', 'File Location', 'Functional Responsibility'],
          [
            ['UI & Event Controller', 'public/js/ui.js, app.js', 'Manages DOM tree, sidebar, modals, toasts, and keyboard shortcuts.'],
            ['Chat & Stream Engine', 'public/js/chat.js', 'Handles SSE reader loop, typewriter queue, image rendering, and abort.'],
            ['History & Storage', 'public/js/history.js', 'LocalStorage persistence, auto-titling, grouping, and export/import.'],
            ['Markdown & Code Card', 'public/js/markdown.js', 'Custom AST parser, language detection, dark card styling, and XSS sanitization.'],
            ['Backend Chat Router', 'server/routes/chat.js', 'SSE streaming endpoint, status check, and Gemini SDK invocation.'],
            ['Image Synthesis Router', 'server/routes/image.js', 'FLUX.1 synthesis endpoint with aspect ratio and style parsing.']
          ],
          [25, 30, 45]
        ),

        pageBreak(),

        // ---------------- PAGE 11: 06. SYSTEM DESIGN CONTD ----------------
        chapterTitle('06. System Design (Continued)'),
        sectionTitle('Configuration & Secret Management'),
        p('All sensitive operational parameters, specifically the GEMINI_API_KEY and port configuration, are strictly loaded from a secure server-side .env file using dotenv. The client never receives or stores permanent credentials. For demonstration flexibility, users may optionally supply an ephemeral tab session key, which resides strictly in volatile memory and is never written to LocalStorage.'),
        sectionTitle('Data Flow Diagrams (DFD)'),
        p('Data Flow Diagrams visually delineate the path of information from user input through validation, server processing, external API calls, and final UI rendering.'),
        subSectionTitle('DFD Level 0 – Context Diagram'),
        caption('Figure 2: DFD Level 0 – Context Diagram'),
        p('[ User ] <==== (Prompt / Command) ====> ( Process 0: NexoAI ) <==== (Inference / Buffer) ====> [ AI Cloud Services ]', { alignment: AlignmentType.CENTER, bold: true }),
        subSectionTitle('DFD Level 1 – Interaction & Synthesis Flow'),
        caption('Figure 3: DFD Level 1 – Interaction & Synthesis Flow'),
        p('[ 1.0 Client Input & Intent ] ---> [ 2.0 Security Proxy & Rate Limiter ] ---> [ 3.0 Model Inference (SSE / FLUX.1) ] ---> [ 4.0 Paced Rendering & Storage ]', { alignment: AlignmentType.CENTER, bold: true }),

        pageBreak(),

        // ---------------- PAGE 12: 06. SYSTEM DESIGN ADVANTAGES ----------------
        chapterTitle('06. System Design (Continued)'),
        sectionTitle('Key Architectural Advantages'),
        p('The structural organization of NexoAI affords several distinct advantages over standard chatbot implementations:'),
        bullet('By coupling SSE chunks with an adaptive token pacing queue (~18ms interval), the user experiences a fluid, authentic human-like typing rhythm rather than abrupt text blocks or visual flickering.', 'Organic Typewriter Streaming: '),
        bullet('Integrated AbortController propagates cancellation signals to the active network stream. Aborting halts upstream Gemini token generation immediately, conserving bandwidth and API quota while preserving all partially generated text.', 'Immediate Upstream Cancellation: '),
        bullet('Users seamlessly switch between complex software engineering, essay brainstorming, and high-definition diffusion image synthesis inside one single conversational thread.', 'Unified Multi-Modal Workflow: '),
        bullet('Constructed without heavy frontend frameworks (React, Angular, Vue, or Tailwind), enabling instantaneous initial page loads (<100ms) and minimal mobile memory consumption.', 'Zero-Dependency Client Footprint: '),
        bullet('Features IP-based sliding-window rate limiters, strict payload validation schemas, XSS sanitization, and isolated .env credential protection.', 'Enterprise Defense-in-Depth: '),
        bullet('Built-in QuotaExceededError handling automatically detects browser storage saturation and auto-prunes the oldest unpinned conversations, ensuring the active chat never fails to save.', 'Storage Quota Resilience: '),
        bullet('Full support for keyboard navigation (Ctrl+K, Ctrl+B, Alt+I, Esc), ARIA live regions, and automated reduced-motion preferences.', 'Accessibility & Responsive Design: '),

        pageBreak(),

        // ---------------- PAGE 13: 07. TECHNOLOGIES USED ----------------
        chapterTitle('07. Technologies Used'),
        sectionTitle('Frontend Stack'),
        bullet('Semantic markup featuring CSS Custom Properties (variables), glassmorphism floating input containers, responsive flex/grid layouts, and mobile slide-over drawers.', 'HTML5 & CSS3: '),
        bullet('Object-oriented controllers (ChatController, UIController, ChatHistoryManager, MarkdownRenderer) utilizing ES modules.', 'Modular JavaScript (ES6+): '),
        bullet('Tokenizes headers, bold, italics, blockquotes, ordered/unordered lists, code snippets, and fenced code blocks with XSS protocol sanitization.', 'Custom Markdown Parser: '),
        sectionTitle('Backend Stack'),
        bullet('Event-driven asynchronous runtime executing the application server.', 'Node.js (v18+ LTS): '),
        bullet('Robust web framework serving static client assets and routing REST endpoints (/api/chat, /api/image).', 'Express.js (v4.21+): '),
        bullet('In-memory rate limiting middleware enforcing 30 req/min for conversational chat and 20 req/min for image generation.', 'Sliding-Window Rate Limiter: '),
        sectionTitle('AI Engine & Cloud Services'),
        bullet('Official unified SDK interfacing with gemini-2.5-flash via HTTP SSE streams with system instruction personas.', 'Google Gen AI SDK (@google/genai): '),
        bullet('State-of-the-art latent diffusion model generating high-resolution binary JPEG buffers with aspect ratio mapping and style modifiers.', 'FLUX.1 Diffusion Engine: '),
        caption('Table 4: Hardware and software requirements specification'),
        createReportTable(
          ['Category', 'Component', 'Minimum Requirement'],
          [
            ['Hardware', 'Processor', 'Intel Core i3 / AMD Ryzen 3 or higher'],
            ['Hardware', 'Memory (RAM)', '4 GB minimum (8 GB recommended)'],
            ['Hardware', 'Disk Storage', '500 MB free space for runtime and source'],
            ['Hardware', 'Network', 'Active broadband Internet connection'],
            ['Software', 'Operating System', 'Windows 10/11, macOS, or Linux'],
            ['Software', 'JavaScript Runtime', 'Node.js v18.0.0 or higher'],
            ['Software', 'Package Manager', 'npm v9.0.0 or higher'],
            ['Software', 'Web Browser', 'Google Chrome, Mozilla Firefox, Microsoft Edge']
          ],
          [25, 30, 45]
        ),

        pageBreak(),

        // ---------------- PAGE 14: 08. IMPLEMENTATION ----------------
        chapterTitle('08. Implementation'),
        sectionTitle('Implementation Overview'),
        p('The application is launched locally via npm start running on development port 3000. When the user navigates to http://localhost:3000, the server serves the optimized assets from the /public directory. Chat controllers bind DOM listeners, initialize LocalStorage sessions, and establish health checks via GET /api/chat/status.'),
        sectionTitle('Conversational & Diffusion Synthesis Interaction'),
        p('NexoAI implements automatic intent routing. If the user submits conversational questions or code queries, the payload is serialized and posted to /api/chat. If the user activates Image Mode or prefixes their message with /image, the client routes the request to /api/image/generate.'),
        caption('Figure 4: Illustrative multi-modal conversational interaction'),
        p('USER: "/image A cybernetic neon lotus flower floating in dark water, 16:9 cinematic"\nASSISTANT: [ Shimmer Skeleton Loading... ] ===> [ FLUX.1 16:9 HD Artwork ] [Zoom Lightbox] [Download HD]', { alignment: AlignmentType.CENTER, bold: true, size: 21 }),
        p('During text generation, incoming SSE tokens are pushed to a ring queue and drained at 18ms intervals. Code blocks are automatically formatted into dark syntax cards with dedicated "Copy Code" buttons. During image generation, a shimmer skeleton card with an animated spinner appears until the base64 JPEG data URI is loaded.'),

        pageBreak(),

        // ---------------- PAGE 15: 09. TESTING AND EVALUATION ----------------
        chapterTitle('09. Testing and Evaluation'),
        p('To verify robustness, security, and performance, NexoAI was subjected to a comprehensive automated test suite utilizing Node.js\'s native test runner (node --test). A total of 54 unit and integration tests were authored and verified with a 100% pass rate.'),
        caption('Table 5: Functional test cases and verification results'),
        createReportTable(
          ['Test ID', 'Test Target', 'Expected Behavior', 'Observed Result'],
          [
            ['TC-01', 'Gemini SSE Streaming', 'Chunks accumulate smoothly; stream terminates cleanly on done:true.', 'Pass (Tokens buffered and paced at 18ms)'],
            ['TC-02', 'Response Abort', 'User Stop action terminates stream; preserves partial content without errors.', 'Pass (No unhandled exceptions; status 200)'],
            ['TC-03', 'FLUX.1 Image Synthesis', 'Synthesizes base64 JPEG with valid dimension mapping for all aspect ratios.', 'Pass (Accurate dimensions: 1:1, 16:9, etc.)'],
            ['TC-04', 'Rate Limiting Middleware', 'Allows requests within limits; rejects excessive calls with HTTP 429.', 'Pass (Rate headers set; 429 enforced)'],
            ['TC-05', 'Chat Request Validation', 'Rejects missing messages, empty content, or oversized payloads with HTTP 400.', 'Pass (Rejection schema verified)'],
            ['TC-06', 'XSS Sanitization', 'Neutralizes malicious HTML tags and scripts inside code and markdown links.', 'Pass (Strict entity escaping verified)'],
            ['TC-07', 'LocalStorage Multi-Chat', 'Maintains grouped chats, pinning, renaming, and auto-generates titles.', 'Pass (Persistent state restored)'],
            ['TC-08', 'Storage Quota Resilience', 'Auto-prunes oldest unpinned chat upon browser QuotaExceededError.', 'Pass (Emergency cleanup active)']
          ],
          [10, 25, 40, 25]
        ),
        p('All automated test suites execute in approximately 240 milliseconds, confirming high test velocity and continuous integration readiness.'),

        pageBreak(),

        // ---------------- PAGE 16: 10. RESULTS AND DISCUSSION ----------------
        chapterTitle('10. Results and Discussion'),
        sectionTitle('Results'),
        p('The deployed NexoAI application successfully achieves sub-second initial token streaming latency and human-like typing pacing. Across rigorous stress tests, conversational memory reliably tracks multi-turn dialogs up to the configured 20-turn threshold. The integrated FLUX.1 diffusion pipeline synthesizes full 512x512 and 768x432 artwork buffers within 3–6 seconds without requiring paid client-side API tiers.'),
        sectionTitle('Key Findings'),
        bullet('Raw SSE chunks arrive in sporadic bursts. Buffering chunks into a character queue rendered at ~18ms intervals creates an exceptionally comfortable reading experience.', 'Client-Side Pacing Dramatically Improves UX: '),
        bullet('Relaying Gemini and diffusion calls through an Express middleware layer completely prevents client credential theft and enforces IP rate quotas.', 'Server-Side Proxy Secures Infrastructure: '),
        bullet('Eschewing heavy frontend frameworks resulted in a minified application footprint under 50KB, ensuring instant mobile and desktop responsiveness.', 'Vanilla Web Technologies Provide Superior Speed: '),
        sectionTitle('Limitations'),
        bullet('Like all foundation LLMs, the underlying model may occasionally hallucinate factual citations; users are encouraged to verify critical technical claims.', 'Hallucination Potential: '),
        bullet('Latency and uptime are partially contingent upon upstream Google GenAI cloud service health.', 'Third-Party Model Availability: '),
        sectionTitle('Project Repository Link'),
        p('The complete open-source code, automated tests, and configuration guides are published at:'),
        p('GitHub: https://github.com/gitgaurav-web/NexoAi', { bold: true, color: '1A73E8' }),

        pageBreak(),

        // ---------------- PAGE 17: 11. CONCLUSION ----------------
        chapterTitle('11. Conclusion'),
        p('NexoAI establishes a robust, highly capable, and secure conversational artificial intelligence platform that unites cutting-edge Large Language Models with Latent Diffusion image synthesis. By replacing rigid catalogue lookups and static chat interfaces with an adaptive streaming typewriter pipeline, customizable aspect ratios, and intelligent intent parsing, NexoAI demonstrates how modern web applications can deliver multi-modal AI capabilities cleanly and securely.'),
        p('The project successfully fulfilled all primary and specific objectives, verifying that enterprise-grade security, rapid responsiveness, and elegant user interfaces can be achieved using lightweight vanilla frontend architectures paired with an Express.js backend gateway.'),
        sectionTitle('Future Work'),
        bullet('Integrate Web Speech API (SpeechRecognition and SpeechSynthesis) for hands-free bidirectional voice conversations.', 'Voice Interaction Subsystem: '),
        bullet('Allow users to upload PDF documents, spreadsheets, and diagrams for contextual semantic question-answering.', 'Document & Multimodal PDF Analysis: '),
        bullet('Provide optional end-to-end encrypted database sync (e.g., PostgreSQL / Supabase) for multi-device history access.', 'Cross-Device Cloud Synchronization: '),
        bullet('Incorporate mask-based image editing tools allowing users to modify specific regions of generated diffusion artwork.', 'Fine-Grained Prompt Inpainting: '),

        pageBreak(),

        // ---------------- PAGE 18: 12. REFERENCES ----------------
        chapterTitle('12. References'),
        bullet('Google, "Gemini API Documentation & SDK Reference," Google AI for Developers, 2026. Available: https://ai.google.dev/gemini-api/docs', '1. '),
        bullet('Vaswani, A., Shazeer, N., Parmar, N., Uszkoreit, J., Jones, L., Gomez, A. N., Kaiser, L., and Polosukhin, I., "Attention Is All You Need," Advances in Neural Information Processing Systems (NeurIPS), 2017.', '2. '),
        bullet('Black Forest Labs, "FLUX.1 Text-to-Image Diffusion Models," Technical Report & Model Specifications, 2024. Available: https://blackforestlabs.ai', '3. '),
        bullet('Node.js Foundation, "Node.js v18+ LTS Architecture & Asynchronous Event Loop Documentation," 2026. Available: https://nodejs.org/docs/', '4. '),
        bullet('Express.js Community, "Express: Fast, Unopinionated, Minimalist Web Framework for Node.js," 2026. Available: https://expressjs.com/', '5. '),
        bullet('Mozilla Developer Network (MDN), "Server-Sent Events (SSE) & Streams API Specification," MDN Web Docs, 2026. Available: https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events', '6. '),
        bullet('Open Web Application Security Project (OWASP), "Top 10 Security Guidelines for LLM Applications and REST APIs," OWASP Foundation, 2025.', '7. '),
        bullet('Ricci, F., Rokach, L., and Shapira, B. (eds.), Recommender Systems Handbook, Springer, 2022.', '8. '),

        pageBreak(),

        // ---------------- PAGE 19: 13. APPENDIX ----------------
        chapterTitle('13. Appendix – Project Details'),
        createReportTable(
          ['Field', 'Details'],
          [
            ['Project Title', 'NexoAI – AI-Powered Multi-Modal Conversational & Diffusion Synthesis Chatbot'],
            ['Student Name', 'GAURAV'],
            ['USN / Roll No', '1SB24CS071'],
            ['Department', 'Department of Computer Science and Engineering'],
            ['Guide / Supervisor', 'Dr. KARTHIKA (Assistant Professor)'],
            ['Institution', 'College of Engineering and Technology'],
            ['Project Type', 'Full-Stack Multi-Modal AI Web Application'],
            ['Primary Technologies', 'HTML5, CSS3, ES6+ JavaScript, Node.js, Express.js, Google Gemini API, FLUX.1 Diffusion Engine'],
            ['Security Features', 'Sliding-window rate limiting, input validation schemas, .env key isolation, XSS escaping'],
            ['Automated Tests', '54 Unit and Integration Tests (100% Pass Rate via npm test)'],
            ['Open-Source Repository', 'https://github.com/gitgaurav-web/NexoAi'],
            ['Date of Submission', '30/11/2026']
          ],
          [32, 68]
        )
      ]
    }
  ]
});

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync('NexoAI_College_Project_Report.docx', buffer);
  console.log('NexoAI_College_Project_Report.docx created successfully! Size:', buffer.length, 'bytes');
}).catch(err => {
  console.error('Error creating docx:', err);
  process.exit(1);
});
