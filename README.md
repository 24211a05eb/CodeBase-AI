# CodeBase AI

A React and Vite workspace for exploring sample code, with a Spring Boot assistant for general questions. Gemini receives the current question and mode-specific instructions. The selected project, files and earlier messages stay in the browser. Avoid entering secrets in questions.

## Run in VS Code

Open the repository root as a folder. Use two PowerShell terminals. Install a JDK 21, Node.js 22.12 or newer, and npm. The included Maven wrapper downloads Maven 3.9.16 and dependencies on first use. Verify the active JDK with `java -version` and `javac -version`. If needed, set `JAVA_HOME` to the JDK folder in the backend terminal.

### 1. Start Spring Boot

Create a Gemini key in [Google AI Studio](https://aistudio.google.com/apikey). Copy `backend/.env.example` to `backend/.env` and add the key after `GEMINI_API_KEY=`. The `.env` file is ignored by Git.

```powershell
cd backend
Copy-Item .env.example .env
notepad .env
.\mvnw.cmd spring-boot:run
```

Spring loads `.env` from the backend working directory. Process environment variables override values in the file. Restart the backend after setting or changing the key. Without a key the server starts and chat returns HTTP 503 with setup guidance. On macOS and Linux use `sh mvnw spring-boot:run` from `backend`.

[backend/.env.example](backend/.env.example) documents the available backend settings. Keep credentials out of the repository, Vite, logs, and screenshots.

| Backend variable | Default or purpose |
| --- | --- |
| `GEMINI_API_KEY` | Required for live answers |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` |
| `GEMINI_TIMEOUT` | `35s`. The browser stops waiting after 45 seconds |
| `SERVER_PORT` | `8080`, bound to 127.0.0.1 |
| `CORS_ALLOWED_ORIGINS` | Comma-separated list. Defaults to HTTP localhost and 127.0.0.1 on ports 5173, 5187 and 4173 |

### 2. Start Vite

Run in the second terminal from the repository root.

```powershell
npm.cmd ci
npm.cmd run dev -- --host 127.0.0.1 --port 5187 --strictPort
```

Visit the [landing page](http://127.0.0.1:5187/) for the interactive login walkthrough. Choose **Open workspace** or go directly to the [dashboard](http://127.0.0.1:5187/dashboard). The walkthrough and sample tools work with Vite alone.

Open the [AI Assistant](http://127.0.0.1:5187/assistant). Select a mode, type a general question and send it. Selecting a different mode on a saved answer lets you request that variation explicitly. Switching between cached explanations makes no API call. **Try sample code** opens the original local walkthroughs. **New chat** returns to Gemini.

Vite defaults to `VITE_API_BASE_URL=http://localhost:8080`. To override it, copy [.env.example](.env.example) to `.env.local` at the project root, edit the URL and restart Vite. Never put the Gemini key in a `VITE_` variable. If you use another Vite port, include its exact origin in `CORS_ALLOWED_ORIGINS` and restart Spring Boot.

## Chat API

Send `POST /api/ai/chat` with `Content-Type: application/json`. Use this check with a configured key to request one real response from Google. Provider quota and charges may apply.

```powershell
Invoke-RestMethod -Method Post -Uri 'http://localhost:8080/api/ai/chat' -ContentType 'application/json' -Body '{"question":"Explain object-oriented programming","mode":"BEGINNER"}'
```

The body accepts a nonblank question up to 4,000 UTF-16 units and a mode. The JSON body limit is 24 KiB. **BEGINNER** uses plain language and analogies. **DEVELOPER** gives implementation details and optional code. Both return `answer` and `mode`. **VISUAL** adds 2–7 numbered steps for the existing playback controls. Each step contains a title, simple and technical explanations, optional illustrative code, source and destination labels, and an animation type. The server sets `filePath`, `functionName`, `startLine` and `endLine` to null. These illustrations cannot trace a repository.

Chat errors contain a safe `message`. HTTP 400 indicates malformed input, 413 a large body, 415 an unsupported content type, 429 a quota limit, 502 an upstream or response problem, 503 missing or rejected credentials, and 504 a timeout. Browser cancellation stops waiting for a response. A provider request already sent may still consume quota.

## Build and test

```powershell
# From the repository root
npm.cmd run build
cd backend
.\mvnw.cmd clean verify
```

The backend tests use a local HTTP stand-in for Gemini and require no credentials. The frontend build goes to `dist/` and the executable JAR to `backend/target/`. Run `npm.cmd run preview` from the project root to preview the production frontend. On a static host, configure a fallback to `index.html` for nested routes. The API is designed for local development and has no user authentication.

## Demonstration

1. Choose a project from the dashboard title, open a source file from the illustration or switch to **Recent files**. In **Repositories**, filter by language or status, sort the results and switch between list and grid views. Use Ctrl+K or Cmd+K to search for pages, projects and files.
2. Use **Import Repository** to try the example GitHub URL or select a ZIP. The browser keeps a demo entry with the project name and sample statistics. Remove it from the repository details page.
3. In **Code Explorer**, choose `Login.jsx` and select `handleLogin` in the explanation panel. On narrow screens use Files, Code and Insights to switch panels.
4. Inspect an architecture node and its connections. Drag nodes, pan the canvas, zoom or use the fit control.
5. Run **Function Flow** and **Frontend–Backend Mapping**. Compare the successful and failed login scenarios. Pause and step through the response, then open the linked source.
6. Search the dependency graph for `api.js`. In **Change Impact Analysis** choose `AuthService.java` or `api.js` and compare the suggested tests.
7. Choose **Try sample code** in the assistant, ask a suggested sample question, expand its source references, and inspect a highlighted snippet. Adjust theme, density, line numbers, notifications and animation preferences in Settings.

## Frontend scope

- All projects share the same illustrative login module. The sample source is display text, including the Java and SQL snippets and examples of HTTP requests. The snippets never run.
- Imports check URL format or local file name and size. They never read archive contents, upload files, fetch repositories, or create a real analysis.
- Figures, timestamps, risk classifications, relationships, playback, sample answers and notifications use demonstration data. The general assistant calls the Spring Boot API. There is no repository ingestion, retrieval or execution tracing.
- Profile details, workspace preferences, recently viewed files, added demo projects and conversations persist in browser local storage under keys beginning with `codebase.`. Use fictional details during a demonstration. The local sample workspace works offline after installation. Gemini conversations are stored locally and are not sent back as chat memory.

## Project structure

`src/pages` contains the route components. `src/components` contains shared UI, navigation, the editor, dashboard, repository cards and diagram controls. `src/data/mock` holds the example source and relationships. `src/hooks/workspace.jsx` manages local state. `src/styles` holds theme tokens and responsive component styles.

`src/api/chat.js` calls Spring Boot. `src/components/assistant` renders live and sample explanations. The Java 21 backend uses Spring Boot 4.2.0 (Web MVC, Validation, DevTools and Web MVC Test) and [LangChain4j Google AI Gemini](https://docs.langchain4j.dev/integrations/language-models/google-ai-gemini/) 1.25.0.

```text
backend/
  .mvn/wrapper/maven-wrapper.properties
  .env.example  .gitattributes  mvnw  mvnw.cmd  pom.xml
  src/main/resources/application.properties
  src/main/java/com/codebaseai/
    CodeBaseAiApplication.java
    config/      ChatBodyLimit.java  GeminiConfig.java  WebConfig.java
    controller/  AiController.java
    dto/         ChatRequest.java  ChatResponse.java  VisualStep.java
    exception/   AiException.java  ApiExceptionHandler.java
    model/       ExplanationMode.java
    service/     AiService.java  VisualExplanation.java
  src/test/java/com/codebaseai/
    CodeBaseAiApplicationTests.java
    service/AiServiceTests.java
```
