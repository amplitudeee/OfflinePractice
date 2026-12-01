# Oldagram Project Instructions

## Goal

Build the Oldagram feed shown in `instructions.mp4`. Start with one post; match the reference layout using the supplied images and make the post action icons respond to hover.

## Video requirements

- Create the first post.
- Use semantic HTML.
- Add hover effects to the post icons.

**Stretch goal:** use JavaScript to render all three posts from the `posts` array in `index.js`.

## What is already provided

- `index.html` — page shell, logo, and stylesheet/script links.
- `index.css` — starter styles.
- `index.js` — a `posts` array with three post objects. Each has `name`, `username`, `location`, `avatar`, `post`, `comment`, and `likes`.
- `images/` — logo, user avatar, post-specific avatars and photos, and the heart, comment, and direct-message icons.

For the required first post, use the first object in `posts` (Vincent van Gogh) and its matching avatar and post image. Keep the image paths relative to the project root, such as `images/post-vangogh.jpg`.

## Suggested build order

1. **Plan the post structure.** Use a page header for the Oldagram logo and a main feed containing an article for the post. Inside the article, separate the author details, post photo, action icons, likes, and caption into readable sections.
2. **Build the first post in `index.html` / `index.js`.** Use the provided data rather than retyping post content and image paths in multiple places.
3. **Style the layout in `index.css`.** Match the video reference: a clean page with a centered, narrow feed and a clear post-card hierarchy. Make the post image fill the card width while preserving its aspect ratio.
4. **Add icon hover states.** Apply a visible but subtle hover treatment to the heart, comment, and direct-message icons. Keep the icons usable at smaller screen widths.
5. **Check the result.** Confirm all images load, text is readable, the card fits a narrow viewport, and hovering each icon changes its appearance.
6. **Optional stretch goal:** generate one article per item in `posts` with JavaScript instead of hard-coding the first post.

Use semantic elements where they fit (`header`, `main`, `article`, `section`, and paragraphs). Give meaningful images descriptive `alt` text; treat purely decorative icons appropriately for accessibility.

## Run the project

From this folder:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. `npm start` also starts the dev server. To check a production build, run `npm run build`. Vite is the only listed dependency; the page itself uses local assets and does not need an API.
