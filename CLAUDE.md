# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with this repository.

## Project Overview

This is a **WeChat Miniprogram (微信小程序)** for a restaurant ordering demo. No build step — it runs directly in WeChat DevTools. All data is persisted via `wx.setStorageSync` / `wx.getStorageSync` (localStorage). There is no backend.

## Commands

- **Open in WeChat DevTools**: Import the project root (where `project.config.json` lives), select the WeChat Mini Program project type
- **Preview**: Use the Preview button in DevTools
- **No npm/node build pipeline**: All JS files are loaded directly by the miniprogram runtime

## Architecture

### Directory Structure

```
├── project.config.json          # DevTools project config
└── miniprogram/
    ├── app.js                   # App entry, defines global storage keys in globalData
    ├── app.json                 # Route config, tabBar, window settings
    ├── app.wxss                 # Global styles (.btn-primary, .safe-bottom)
    ├── sitemap.json
    ├── assets/                  # Tab bar icons
    ├── pages/                   # 8 pages, each with .js/.json/.wxml/.wxss
    │   ├── menu/                # Home: search, categories, favorites filter, "recently ordered" chips
    │   ├── cart/                # Cart list, add/minus items, clear
    │   ├── checkout/            # Order form: service type, coupon, marketing calculation
    │   ├── orders/              # Order history list with points balance
    │   ├── order-detail/        # Single order detail, complete order, reorder
    │   ├── dish-detail/         # Single dish detail, favorites, add to cart
    │   ├── marketing/           # Campaign rules display
    │   └── points/              # Points balance and ledger
    └── utils/                   # Shared modules
        ├── cart.js              # Cart CRUD (read/write/normalize/count/total/add/merge)
        ├── menu.js              # MENU demo data + findDish, filterMenuByKeyword, SPICY_LABEL
        ├── ordersStore.js       # Order storage (read/write/find/patch)
        ├── marketing.js         # Campaign data + computeMarketing for dish/price discount calculation
        ├── favorites.js         # Favorites list stored in wx storage
        ├── recent.js            # Recently ordered dishes tracking
        ├── points.js            # Points earning, ledger, balance
        └── time.js              # Shared time formatting (padZero, formatTime)
```

### Page Lifecycle Pattern

Each page follows a consistent pattern:
- `onLoad(options)` — initialize data from URL params or cart
- `onShow()` — refresh state when page becomes visible (cart changes from other pages)
- Methods named `on<EventType>` (e.g. `onAdd`, `onMinus`, `onToggleFav`)
- `wx.switchTab()` for tabBar pages, `wx.navigateTo()` for detail pages

### Data Flow

```
Storage (wx.setStorageSync) ←→ utils/* ←→ Pages ←→ WeChat UI (wxml bindings)
```

All storage keys are defined in `app.js:globalData`. Each utility module reads/writes its own slice:
- `cartKey` → `utils/cart.js`
- `ordersKey` → `utils/ordersStore.js`
- `favoritesKey` → `utils/favorites.js`
- `recentKey` → `utils/recent.js`
- `pointsKey` → `utils/points.js`

### Marketing Calculation

`utils/marketing.js:computeMarketing(lines)` applies discounts in two stages:
1. **Per-dish discounts** — DISH_PROMOS reduce individual line prices
2. **Order-level tier** — ORDER_PROMOS picks the best single tier from the post-dish-discount subtotal

Pages then layer coupons on top of the marketing-discounted amount.

### Key Conventions

- CommonJS (`require`/`module.exports`) — this is the miniprogram standard
- `findDish(dishId)` in `utils/menu.js` is the central dish lookup used by most pages
- `normalizeCart()` validates cart data by looking up dish info and ensuring qty > 0
- Time formatting uses the shared `utils/time.js` (padZero, formatTime)
- WXML templates use `data-id` on `bindtap` handlers; read via `e.currentTarget.dataset.id`
- rpx units for responsive sizing in WeChat miniprogram
