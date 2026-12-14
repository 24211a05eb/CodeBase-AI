# CodeBase AI

A frontend demonstration of a codebase question-answering workspace. Built with React, JavaScript, Vite, Tailwind CSS, React Router, Motion, React Flow, Lucide and Prism React Renderer.

## Run locally

Use Node.js 22.12 or newer and npm. From the project directory run

```sh
npm install
npm run dev -- --host 127.0.0.1 --port 5187
```

Open [CodeBase AI](http://127.0.0.1:5187/) or use the local address printed by Vite. For a clean installation from the dependency lockfile, use `npm ci` in place of `npm install`.

To build and preview the production frontend run

```sh
npm run build
npm run preview
```

The production output is in `dist/`. On a static host, configure a fallback to `index.html` so browser refreshes work on nested routes.

## Demonstration

1. Explore dashboard activity and open a repository. Use Ctrl+K or Cmd+K to search for pages, projects and files.
2. Use **Import Repository** to try the example GitHub URL or select a ZIP. The browser keeps a demo entry with the project name and sample statistics. Remove it from the repository details page.
3. In **Code Explorer**, choose `Login.jsx` and select `handleLogin` in the explanation panel. On narrow screens use Files, Code and Insights to switch panels.
4. Inspect an architecture node and its connections. Drag nodes, pan the canvas, zoom or use the fit control.
5. Run **Function Flow** and **Frontend–Backend Mapping**. Compare the successful and failed login scenarios. Pause and step through the response, then open the linked source.
6. Search the dependency graph for `api.js`. In **Change Impact Analysis** choose `AuthService.java` or `api.js` and compare the suggested tests.
7. Ask a suggested assistant question, expand its source references, and inspect a highlighted snippet. Adjust theme, density, line numbers, notifications and animation preferences in Settings.

## Frontend scope

- All projects share the same illustrative login module. The sample source is display text, including the Java and SQL snippets and examples of HTTP requests. The snippets never run.
- Imports check URL format or local file name and size. They never read archive contents, upload files, fetch repositories, or create a real analysis.
- Figures, timestamps, risk classifications, relationships, playback, assistant answers and notifications use demonstration data. The assistant recognises a small set of topics and offers suggestions for other prompts.
- Profile details, workspace preferences, recently viewed files, added demo projects and conversations persist in browser local storage under keys beginning with `codebase.`. Use fictional details during a demonstration. No server, credentials, database, AI connection or environment file is required.

## Project structure

`src/pages` contains the route components. `src/components` contains shared UI, navigation, the editor, dashboard, repository cards and diagram controls. `src/data/mock` holds the example source and relationships. `src/hooks/workspace.jsx` manages local state. `src/styles` holds theme tokens and responsive component styles.
