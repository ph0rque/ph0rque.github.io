# System Patterns

## Architecture
- **Static Site Generation (SSG)**: Astro builds the site to static HTML/CSS/JS for optimal performance.
- **Component-Based**: UI is built using Astro components for layout and structure, and React/Preact for interactive elements like Modals.
- **Styling**: Plain CSS. Design tokens (colors, fonts, spacing) and shared styles live in `src/styles/global.css`; each component keeps its own scoped `<style>` block.

## Design Patterns
- **Layouts**: `BaseLayout` wraps all pages to provide common structure (Head, Header, Footer).
- **Data Management**: Project data is stored in `src/content/projects/*.json` and accessed via Astro's content collections or simple imports (currently JSON files in `src/content` per file structure, likely adapted to Content Collections API or simple imports).
- **Interactivity**:
  - **Modals**: implemented using React/Preact to handle state (open/close) and DOM manipulation (portals if needed).
  - **Theme**: handled via local storage and system preference detection, applying a class to the `html` element.

## key Decisions
- **Astro**: Chosen for performance and "islands architecture" where only interactive parts ship JS.
- **No CSS framework**: Tailwind was removed in the canvas redesign; the theme switches by toggling a `dark` class on `<html>`, which swaps the design tokens.
- **No Hero**: Strategic decision to put projects front and center.
- **Video Thumbnails**: Prioritizing dynamic content over static screenshots.

