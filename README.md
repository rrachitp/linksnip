# LinkSnip ✂️

![CI](https://github.com/YOUR-USERNAME/linksnip/actions/workflows/ci.yml/badge.svg)

**LinkSnip** is a URL shortener built with Node.js and Express. It turns long links into short ones (like TinyURL), redirects visitors to the original URL and tracks how many times each link was clicked.

The project includes a GitHub Actions **CI pipeline** (Lint → Test → Build) that runs automatically on every push to `main`.

## Features

- Shorten any `http`/`https` URL into a 6-character code
- Custom aliases (e.g. `/my-project`)
- Optional link expiry (1–365 days)
- Click counter and last-visited time for each link
- Same long URL returns the same short code (no duplicates)
- Links are saved to `data/links.json`, so they survive a restart
- Simple web page to create, copy, view and delete links
- REST API with proper status codes (201, 302, 400, 404, 409, 410)

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 22 |
| Framework | Express 5 |
| Frontend | HTML, CSS, JavaScript |
| Testing | Jest + Supertest |
| Linting | ESLint |
| CI | GitHub Actions |

## Project Structure

```
linksnip/
├── .github/
│   └── workflows/
│       └── ci.yml              # CI pipeline: Lint → Test → Build
├── src/
│   ├── controllers/
│   │   └── linkController.js   # handles HTTP requests and responses
│   ├── routes/
│   │   └── linkRoutes.js       # maps URLs to controller functions
│   ├── services/
│   │   └── linkService.js      # business logic (create, resolve, expiry)
│   ├── store/
│   │   └── linkStore.js        # data storage (memory + JSON file)
│   ├── utils/
│   │   ├── codeGenerator.js    # random short code generator
│   │   └── validator.js        # URL and alias validation
│   ├── app.js                  # Express app setup
│   └── server.js               # starts the server
├── public/                     # web page (HTML, CSS, JS)
├── tests/                      # unit and API tests
├── scripts/
│   └── build.js                # build script (creates dist/)
├── data/                       # saved links (links.json)
├── eslint.config.js
├── package.json
└── README.md
```

The code follows a **layered architecture**: Routes → Controller → Service → Store. Each layer has one job, which makes the code easy to test and change.

## Getting Started

```bash
npm install        # install dependencies
npm start          # start the app at http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm start` | Start the server |
| `npm run dev` | Start with auto-restart on file changes |
| `npm run lint` | Check code style with ESLint |
| `npm test` | Run all tests with coverage report |
| `npm run build` | Verify the app and create the `dist/` folder |

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/shorten` | Create a short link. Body: `{ "url": "...", "alias": "optional", "expiresInDays": 7 }` |
| `GET` | `/:code` | Redirect to the original URL |
| `GET` | `/api/links` | List recent links |
| `GET` | `/api/links/:code` | Get stats for one link |
| `DELETE` | `/api/links/:code` | Delete a link |
| `GET` | `/health` | Health check |

## CI Pipeline

The workflow in `.github/workflows/ci.yml` runs on every push and pull request to `main`:

```
Lint  ──►  Unit Tests  ──►  Build
```

Each job waits for the previous one (`needs:`), so if Lint fails, Test and Build are skipped. No deployment is done.
