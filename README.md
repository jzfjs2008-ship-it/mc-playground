# MCPlayground

> MCP Protocol Full Lifecycle Development Tool - IDE Debugging + Testing + Registry Integration

## 🎯 Overview

MCPlayground is a comprehensive development workbench for MCP (Model Context Protocol) developers. It provides a unified interface for debugging, testing, and managing MCP servers throughout their entire lifecycle.

## ✨ Features

### Layer 1: Debug Layer (Desktop Core)
- **Connection Management**: Support for STDIO/HTTP/SSE protocols
- **Tool Discovery**: Automatic listing of all Tools/Resources with schemas
- **Request Console**: Graphical parameter input with real-time results
- **Response Viewer**: Multiple format display (JSON tree/table/raw text/image preview)
- **Request History**: Save and replay with time/Server grouping and search

### Layer 2: Test Layer (Automation)
- **Test Scripts**: JavaScript/Python script writing (Postman-like pm.test syntax)
- **Assertions**: Status code/field/response time/Schema validation
- **Test Suites**: Organize test cases by project with import/export/version control
- **Batch Execution**: One-click run all tests with structured reports
- **Environment Variables**: Multi-environment switching (dev/staging/prod)

### Layer 3: Ecosystem Layer (Core Moat)
- **Registry Integration**: Connect to MCP official/community registries
- **Schema Generation**: MCP Schema → OpenAPI/TypeScript/Python SDK
- **Mock Server**: Generate mocks from schemas for frontend/Agent development
- **Community Library**: Share test suites and configurations

### Layer 4: Enterprise Layer (Paid Conversion)
- **Team Collaboration**: Shared Server configs and test suites
- **OAuth Integration**: Enterprise SSO/OAuth support
- **Audit Logs**: All debug and test operation records
- **Compliance Reports**: MCP tool compliance assessment reports

## 🚀 Getting Started

### Prerequisites
- Node.js >= 18
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/mc-playground.git

# Install dependencies
cd mc-playground
npm install

# Start development server
npm run dev
```

### Build for Production

```bash
# Build the application
npm run build

# Preview the build
npm run preview
```

## 🛠️ Tech Stack

- **Desktop Framework**: Electron + Vite
- **UI Library**: React 18 + TailwindCSS
- **State Management**: Zustand
- **MCP Protocol**: @modelcontextprotocol/sdk
- **Local Storage**: SQLite (better-sqlite3)
- **Code Editor**: Monaco Editor (planned)

## 📁 Project Structure

```
MCPlayground/
├── src/
│   ├── main/           # Electron main process
│   ├── preload/        # Preload scripts
│   └── renderer/       # React application
│       └── src/
│           ├── pages/      # Page components
│           ├── components/ # Reusable components
│           └── assets/     # Static assets
├── public/             # Public assets
└── package.json
```

## 🗺️ Roadmap

- [x] Project scaffolding
- [ ] MCP Client SDK integration
- [ ] Debug workbench (Phase 1)
- [ ] Test suite management (Phase 2)
- [ ] Registry integration (Phase 3)
- [ ] Enterprise features (Phase 4)

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

## 🤝 Contributing

Contributions are welcome! Please read our contributing guidelines before submitting PRs.

---

**Slogan**: MCP开发者的工作台 (MCP Developer Workbench)
