# model lab

A GitHub Pages site for technical ML work — tokenizers, embeddings, interactive
concept labs, and anything else that comes out of model training experiments.
No build step, no framework: plain HTML, CSS, and JS, driven by one config file.

## Structure

```
.
├── index.html              # homepage: hero + search/filter + post grid
├── config.json              # ← add new posts here
├── assets/
│   ├── css/
│   │   ├── style.css        # design tokens + homepage styling
│   │   └── post.css         # shared styling for individual post pages
│   └── js/
│       └── main.js          # reads config.json, renders the grid
└── posts/
    ├── _template.html        # copy this to start a new post
    ├── multilingual-tokenizer.html
    └── embedding-visualizer.html
```

## Publishing a new post

1. Copy `posts/_template.html` to `posts/your-post-slug.html` and fill it in.
2. Add a matching entry to the `posts` array in `config.json`:

```json
{
  "id": "your-post-slug",
  "title": "Your Post Title",
  "description": "One or two sentences for the card on the homepage.",
  "date": "2026-07-25",
  "category": "nlp",
  "tags": ["tag-one", "tag-two"],
  "status": "converged",
  "metric_label": "whatever you're tracking",
  "metric_trend": [10, 14, 20, 28, 35, 40],
  "path": "posts/your-post-slug.html"
}
```

- `category` must match one of the ids in `config.json`'s `categories` array
  (add a new category there if needed — it shows up as a filter pill automatically).
- `status` controls the badge color: `converged` (teal), `live-demo` (amber),
  or `experiment` (grey). Add more by extending the `.status` rules in `style.css`.
- `metric_trend` is any array of numbers — it renders as the small sparkline
  on the card. Use whatever metric makes sense for that project.

No other files need to change. The homepage grid, search, filters, and stats
all regenerate from `config.json` on page load.

## Local preview

Any static file server works, e.g.:

```bash
python3 -m http.server 8000
```

then open `http://localhost:8000`.

## Deploying

Push to GitHub, then in the repo's **Settings → Pages**, set the source to
the `main` branch (root). The site will be live at
`https://YOUR-USERNAME.github.io/YOUR-REPO/`.

Update `config.json`'s `site.github` field to point at your actual repo URL.
