# RentWise: Rental Property Investment Analyzer

A responsive React + TypeScript web app that answers one question for a Lucknow property buyer: **will this flat pay for itself?**

**Live demo:** https://aleena-ayesha-alvi.github.io/rentwise/

## Features

- **Instant analysis as you type:**
  - gross and net rental yield
  - monthly EMI and cash flow
  - upfront cash, including stamp duty
  - cash-on-cash return
  - break-even year
- **15-year projection chart (Recharts)** of equity, loan balance and cumulative cash flow, using reducing-balance amortisation.
- **Locality presets** for six Lucknow localities. The figures are illustrative, not market data.
- **Scenario comparison:** save up to three scenarios and compare them side by side. They persist in `localStorage`, with safe fallbacks when storage is unavailable.
- **Accessible form:**
  - labelled inputs with inline validation messages (`aria-invalid`, `aria-describedby`)
  - visible keyboard focus
  - an `aria-live` results region
  - reduced-motion support
- **Dark mode** that follows the system setting, with a toggle; built on CSS custom properties.
- **Responsive layout:** a sticky input panel on desktop and a single column on mobile.

## Tech

React 19 · TypeScript · Vite · Recharts · Vitest · React Testing Library · GitHub Pages

## Tests

13 tests cover the finance engine (EMI, amortisation, yields, projection, validation) and the UI (presets, validation states, saving scenarios).

```bash
npm install
npm run dev     # local dev server
npm test        # Vitest + React Testing Library
npm run build   # type-check + production build
```

## Structure

```
src/lib/finance.ts      pure, tested calculation engine
src/lib/presets.ts      locality presets and defaults
src/lib/storage.ts      fail-safe localStorage wrapper
src/components/         Field (accessible input), ProjectionChart
src/App.tsx             layout, state, comparison table
```
