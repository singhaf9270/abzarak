# Changelog

All notable changes to **Abzarak** will be documented in this file.
This project adheres to [Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-21
### Added
- Initial public release of **Abzarak (ابزارک)** modular Persian RTL PWA toolbox.
- 139 fully implemented offline-capable tools across 10 categories (Text, Developer, Image, PDF, Math, Date & Time with `jalaali-js`, Design, Converters, Study, Everyday & Digital Security).
- Zero-framework modular TypeScript + Vite architecture with per-category lazy code splitting.
- Central `ToolRegistry`, Persian synonym-aware live `SearchEngine`, `StorageEngine` (IndexedDB + localStorage fallback), `ThemeEngine` (Light / Dark / System), and `PWAEngine`.
- Strict file validation using binary magic bytes, Object URL cleanup, safe math evaluator without `eval`, and dedicated Web Worker for file hashing.
- Automated Vitest test suite (registry, functional, security, and PWA checks) and GitHub Pages CI/CD workflow.
