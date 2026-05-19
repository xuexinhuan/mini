# AGENTS.md

## Cursor Cloud specific instructions

This is a WeChat Miniprogram with **no backend**, **no build step**, and **no runtime server**. The app runs exclusively in WeChat DevTools (macOS/Windows only). Linux cloud VMs cannot render or run the miniprogram GUI.

### Development commands

- **Lint**: `npm run lint` (ESLint configured for wx globals)
- **Test**: `npm test` (Jest with mocked wx runtime — covers all utility modules)
- **Test with coverage**: `npm run test:coverage`

### Key architecture notes

- All business logic lives in `miniprogram/utils/` — these are testable via Node.js with the wx mock in `tests/wx-globals.js`.
- `cart.js` uses a non-standard `require('../../utils/menu.js')` path that WeChat DevTools resolves differently from Node.js. The Jest `moduleNameMapper` in `jest.config.js` handles this.
- Page files (`miniprogram/pages/*/`) use WeChat-specific APIs (`Page()`, `wx.switchTab`, etc.) and cannot be unit-tested without a more complete miniprogram simulator.
- There is no npm build pipeline for the miniprogram itself; `package.json` is purely for dev tooling (lint + test).

### Testing scope

The test suite covers the utility modules (cart CRUD, menu search, marketing discount calculation, order storage, favorites, recents, points). The integration test in `tests/ordering-flow.test.js` exercises the full order flow: browse → add to cart → compute discounts → place order → earn points.
