# Nexus Games Store

Nexus Games Store is a polished, responsive gaming storefront built with semantic HTML5, modular CSS3, and Vanilla JavaScript (ES6). It demonstrates a complete frontend shopping experience without frameworks, build tools, or backend dependencies.

The interface combines a matte-black and purple-neon visual system with glassmorphism, accessible dialogs, dynamic catalog rendering, persistent browser storage, and responsive interactions across desktop, tablet, and mobile devices.

## Features

### Catalog and discovery

- Data-driven catalog with 20 games
- Dynamically generated game cards
- Real-time title, genre, description, category, and platform search
- Genre filtering
- Featured, Top Rated, and New Release filters
- Low-to-high and high-to-low price sorting
- Dedicated Deals, New Releases, and Top Rated sections
- Live result counts and an accessible empty state
- Lazy-loaded, asynchronously decoded cover images

### Game details and shopping

- Responsive glassmorphism game-details dialog
- Game descriptions, platforms, genres, ratings, prices, and discounts
- Persistent shopping cart using LocalStorage
- Duplicate-safe persistent wishlist
- Synchronized cart and wishlist counters
- Toast notifications for commerce actions

### Account and forms

- Frontend-only Login and Register dialog
- Accessible tabbed authentication interface
- Contact form
- Reusable name, email, password, confirmation, and message validation
- Regex-based email validation
- Inline, screen-reader-friendly error messages

### User experience

- Persistent dark and light themes
- Sticky glass navigation
- Responsive hamburger menu
- Loading screen with a safe fallback
- Today’s Deals countdown
- Scroll-reveal and number-counter animations
- Smooth scroll-to-top control
- Escape and backdrop dialog closing
- Keyboard-accessible cards and controls
- Reduced-motion support

## Folder Structure

```text
gamehub/
|-- index.html
|-- README.md
|-- assets/
|   |-- icons/
|   `-- images/
|-- css/
|   |-- animations.css
|   |-- responsive.css
|   `-- style.css
`-- js/
    |-- app.js
    |-- games.js
    |-- storage.js
    `-- ui.js
```

### File responsibilities

- `index.html` — semantic document structure, accessible controls, forms, and dialog shells.
- `css/style.css` — design tokens, base layout, components, themes, cards, dialogs, and forms.
- `css/responsive.css` — tablet and mobile layout adaptations.
- `css/animations.css` — transitions, keyframes, reveal effects, and reduced-motion rules.
- `js/games.js` — the single source of truth for catalog data.
- `js/storage.js` — guarded LocalStorage access for theme, cart, and wishlist state.
- `js/ui.js` — reusable rendering, filtering, sorting, modal, validation, and animation helpers.
- `js/app.js` — application state and event orchestration.

## Screenshots

> Screenshots are intentionally left as placeholders until final production assets are captured.

| Desktop | Mobile |
| --- | --- |
| `assets/images/screenshot-desktop.png` | `assets/images/screenshot-mobile.png` |

## Installation

No package installation or build step is required.

1. Clone or download the project.
2. Open the project directory.
3. Serve it with any static HTTP server.

For example, with Python:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080` in a browser.

The project can also be opened directly through `index.html`, although a local server more closely matches production browser behavior.

## Technical Notes

- Built without React, Vue, Angular, Bootstrap, Tailwind, jQuery, or other UI frameworks.
- Uses Google Fonts and Unsplash image URLs, so those visual assets require an internet connection.
- Cart, wishlist, and theme preferences are stored only in the visitor’s browser.
- Authentication and contact submission are demonstrations; no data is sent to a server.
- Current evergreen versions of Chrome, Edge, Firefox, and Safari are recommended.

## Future Improvements

- Connect authentication and contact forms to secure backend services
- Add dedicated cart and wishlist panels with quantity management
- Integrate a real product API and inventory system
- Add checkout and payment-provider integration
- Add pagination or virtualized catalog rendering for larger datasets
- Cache remote artwork with a service worker for offline resilience
- Add automated unit, accessibility, and end-to-end tests
- Add production screenshots and optimized local image assets
- Add localization and currency selection
- Add account profiles, cloud-synced libraries, and order history

## License

This project is provided as a frontend demonstration. Review third-party font and image licensing before commercial deployment.
