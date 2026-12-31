# ChatABP Icon System

A consistent, production-ready SVG icon set for ChatABP.

## Design rules
- 24 × 24 viewBox for interface icons.
- Rounded caps and joins, 1.8 px stroke.
- `currentColor` strokes so icons inherit text color in light and dark themes.
- No embedded raster images, external fonts, or runtime dependencies.
- Brand mark is a separate blue-and-white SVG.

## Files
- `icons/*.svg` — individual SVG assets.
- `icons/chatabp-mark.svg` — ChatABP brand mark.
- `chatabp-sprite.svg` — SVG symbol sprite for inline use.

## Use individual SVGs in React

```jsx
<img src="/icons/search.svg" alt="" width="18" height="18" />
```

Copy the `icons/` folder into your Vite project's `public/` directory. For example:
`public/icons/search.svg` is available at `/icons/search.svg`.

## Use the sprite

```jsx
<svg aria-hidden="true" width="20" height="20">
  <use href="/chatabp-sprite.svg#icon-search" />
</svg>
```

## Accessibility
For decorative icons, use `aria-hidden="true"` (or `alt=""` on `<img>`).
For icon-only buttons, provide an accessible button label such as
`aria-label="Search conversations"`.

## Suggested semantic mapping
- Navigation: `plus`, `search`, `history`, `menu`, `panel-left`, `settings`
- Chat: `send`, `stop`, `paperclip`, `copy`, `edit`, `trash`, `download`, `share`
- AI: `bot`, `sparkles`, `brain`, `refresh`, `thumb-up`, `thumb-down`
- Starters: `zap`, `book-open`, `lightbulb`, `target`
- Status: `check-circle`, `alert-circle`, `info`, `loader`, `wifi`, `lock`
- Theme: `sun`, `moon`
