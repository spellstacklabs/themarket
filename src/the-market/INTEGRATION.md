# Adding "The Market — by Jessica Farms" to Your Website

This entire game is self-contained inside `src/the-market/`. All styles are scoped under `.jf-market-root` so they will never override your main website's fonts, colors, navbar, or layout.

## 1. Copy the Game Folder & Board Image
1. Copy the entire `src/the-market/` folder into your website project at `src/the-market/`.
2. Copy the official board artwork PNG into your website's `public/` folder (for example, `public/images/the-market-board.png`).
3. Ensure your website's `package.json` has `motion`, `lucide-react`, and `three` (plus `@types/three` for TypeScript) installed.

## 2. Merge Scoped Styles & Fonts
1. Copy the CSS block marked `=== BEGIN: THE MARKET BY JESSICA FARMS SCOPED STYLES ===` from `src/index.css` into your website's global CSS file.
2. Load Google Fonts `Fraunces`, `Plus Jakarta Sans`, and `JetBrains Mono` in your website's `index.html` (if not already loaded).

## 3. Render `<TheMarketGame />` on Your Game Page

```tsx
import { TheMarketGame } from './the-market';

export function MarketGamePage({ onBackHome }: { onBackHome?: () => void }) {
  return (
    <div className="h-[calc(100vh-64px)] w-full">
      <TheMarketGame
        boardImageUrl="/images/the-market-board.png"
        embedded
        onExitToSite={onBackHome}
      />
    </div>
  );
}
```

### Props
- `boardImageUrl` *(optional)*: URL path to your official board artwork PNG.
- `embedded` *(optional, boolean)*: Set to `true` when rendering inside a website layout with a top navbar (uses `h-full` instead of `h-screen`).
- `onExitToSite` *(optional, callback)*: Adds a "Back to Jessica Farms" button in the Main Menu and Settings modal.
- `className` *(optional)*: Extra wrapper classes.

## Ready-to-Paste AI Studio Prompt (For Your Main Website Project)
After copying `src/the-market/` and uploading the board PNG into your Jessica Farms website project, paste this into AI Studio:

> Add a "Play The Market" page to our main navigation that renders `<TheMarketGame embedded boardImageUrl="<PATH_TO_UPLOADED_BOARD_PNG>" onExitToSite={() => navigate('/')} />` from `src/the-market`. Make sure `motion`, `lucide-react`, and `three` (`@types/three`) are installed, keep the scoped `.jf-market-root` styles in our global CSS, and include the Fraunces, Plus Jakarta Sans, and JetBrains Mono fonts in `index.html`.
