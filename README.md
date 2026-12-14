# CalNet

A responsive IPv4 subnet calculator built with React, TypeScript, Vite, and Tailwind CSS.

## Features

- CIDR prefix and IPv4 address validation
- Subnet mask, wildcard mask, network, broadcast, and host range calculations
- Special handling for /0, /1, /30, /31, and /32 subnets
- 32-bit binary visualization with network/host bit colors
- Browser LocalStorage calculation history
- Responsive dark networking dashboard

## Project structure

- `src/App.tsx` contains routes, page views, and shared application state.
- `src/components/` contains reusable dashboard and quick-calculator components.
- `src/lib/` contains IPv4 calculations, history storage, and language support.
- `src/index.css` contains the global layout and application styles.
- `public/` contains the CalNet mark and favicon.

## Development

```bash
npm install
npm run dev
npm test
npm run lint
npm run build
```
