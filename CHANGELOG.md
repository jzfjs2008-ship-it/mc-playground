# Changelog

All notable changes to MCPlayground will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-07-07

### Added
- **MCP Client Core**: STDIO/HTTP/SSE transport support
- **Debug Workbench**: Request history with SQLite storage
- **Schema Form Generation**: Dynamic form generation from JSON Schema
- **Response Viewer**: Multi-format response display (JSON/Table/Text/Image)
- **Test Layer**: Test script system with pm.test() API
- **Registry Integration**: 5 preset MCP servers (Filesystem, GitHub, PostgreSQL, Slack, Brave Search)
- **SDK Generator**: TypeScript/Python SDK generation from MCP schema
- **OpenAPI Generator**: OpenAPI specification generation
- **Configuration Management**: Import/Export functionality
- **Security**: Command injection protection with whitelist validation
- **UX Components**: EmptyState and Skeleton loading components
- **Unit Tests**: 21 test cases covering critical modules
- **Documentation**: JSDoc comments for key functions

### Security
- Fixed command injection vulnerability in STDIO transport
- Added command whitelist validation
- Implemented argument sanitization to prevent shell metacharacter injection
- Removed `shell: true` from process spawn

### Performance
- Bundle size optimization: 273 KB → 227 KB (-17%)
- Code splitting: 3 chunks (react-vendor, index, css)
- Terser minification with console removal
- Virtual scrolling with react-window

### Changed
- Removed unused dependencies: @modelcontextprotocol/sdk, zustand
- Removed unused code: api/mcp.ts, store/serverStore.ts
- Unified error handling with utility functions
- Exported HistoryDatabase class for testing

### Fixed
- All ESLint errors (8 errors → 0)
- TypeScript type issues in stdio-transport.ts
- React component escaping in JsonViewer.tsx
- @ts-ignore directives in preload/index.ts

### Technical Details
- **Test Coverage**: 21 tests (6 test files)
  - command-validator: 5 tests
  - error utils: 6 tests
  - EmptyState: 4 tests
  - Skeleton: 4 tests
  - MCPClient: 1 test
  - HistoryDatabase: 1 test

- **Bundle Analysis**:
  - react-vendor.js: 155.56 KB (68.6%)
  - index.js: 57.20 KB (25.2%)
  - index.css: 14.15 KB (6.2%)
  - Total: 227.91 KB

- **Code Quality**:
  - TypeScript: 0 errors
  - ESLint: 0 errors, 1 warning
  - Security Score: A
  - Overall Score: 8.7/10

---

## [Unreleased]

### Planned Features
- E2E testing with Playwright
- Team collaboration features
- OAuth authentication
- Audit logs
- Performance monitoring with Sentry
- Mock Server based on Schema
- Test report generation (HTML/JSON)
- Multi-language support (i18n)
- Plugin system

### Planned Improvements
- Increase test coverage to 60%+
- Update dependencies (Electron 32→43, React 18→19, Vite 5→8)
- Route lazy loading
- Service Worker for caching
- Further bundle optimization

---

## Version History

| Version | Date | Highlights |
|---------|------|------------|
| 0.1.0 | 2026-07-07 | Initial MVP release with security fixes |

---

[0.1.0]: https://github.com/your-org/mcplayground/releases/tag/v0.1.0
