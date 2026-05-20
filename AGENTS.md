# AGENTS.md

See `CLAUDE.md` for full project architecture and conventions.

## Cursor Cloud specific instructions

### Project overview

WeChat Miniprogram (微信小程序) restaurant ordering demo. No backend, no npm dependencies, no build pipeline. All JS files are loaded directly by the miniprogram runtime.

### Linting / syntax checking

```bash
# Syntax-check all JS files (no ESLint configured)
for f in $(find miniprogram -name '*.js' -type f); do node --check "$f"; done
```

### Running tests

```bash
node test/run-tests.js
```

This exercises all utility modules (`utils/*.js`) under a mock `wx`/`getApp()` environment. The test harness patches Node's module resolver to handle WeChat miniprogram-style require paths (which can escape the `utils/` directory but are clamped to the `miniprogram/` root).

### Running the application

The app can only run in **WeChat DevTools** (微信开发者工具), which is a GUI desktop application. It cannot be run headlessly in a cloud VM. Import the project root (where `project.config.json` lives) into WeChat DevTools and use the simulator.

### Key gotchas

- **Module resolution**: `cart.js` uses `require('../../utils/menu.js')` — a path that makes sense in the WeChat runtime but escapes the directory in Node.js. The test harness handles this with a `Module._resolveFilename` hook that clamps paths to the `miniprogram/` root.
- **No `wx` global in Node.js**: All utility modules that touch `wx.getStorageSync`/`wx.setStorageSync` need a mock `wx` global and `getApp()` stub to run outside WeChat DevTools. See `test/run-tests.js` for the pattern.
- **`touristappid`**: The `appid` in `project.config.json` is a test/tourist ID — no real WeChat developer account is needed for local simulation.
