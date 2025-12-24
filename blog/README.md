# Blog Scraper & CMS Monorepo

A modern monorepo featuring Laravel backend, NodeJS content enrichment scripts, and React frontend for scraping, enhancing, and managing blog content.

## Architecture

```
blog/
├── backend/
│   └── laravel/          # PHP Laravel API
│   └── scripts/nodejs/   # Content enrichment scripts
├── frontend/
│   └── react/            # Modern React UI
└── docs/                 # Documentation
```

## Features

### Phase 1: Blog Scraper & CRUD API
- Scrape 5 oldest blogs from BeyondChats
- Store in PostgreSQL database
- Full CRUD REST API

### Phase 2: Content Enrichment
- Fetch latest articles
- Search Google via SerpAPI
- Scrape top 2 related articles
- Rewrite using Gemini AI
- Republish with citations

### Phase 3: Modern React UI
- Beautiful, responsive design
- View original and enriched articles
- Real-time updates
- Modern grid layouts

## Getting Started

### Prerequisites
- PHP 8.2+
- Composer
- Node.js 18+
- PostgreSQL
- SerpAPI key
- Google Gemini API key

### Backend Setup (Laravel)

```bash
cd backend/laravel
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```

### Scripts Setup (NodeJS)

```bash
cd backend/scripts/nodejs
npm install
cp .env.example .env
# Configure your API keys in .env
npm run enrich
```

### Frontend Setup (React)

```bash
cd frontend/react
npm install
cp .env.example .env
npm run dev
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/articles | List all articles |
| GET | /api/articles/{id} | Get single article |
| POST | /api/articles | Create article |
| PUT | /api/articles/{id} | Update article |
| DELETE | /api/articles/{id} | Delete article |
| POST | /api/scrape | Trigger scraping |
| POST | /api/articles/{id}/enrich | Enrich article |

## Environment Variables

### Laravel (.env)
```
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=blog_cms
DB_USERNAME=postgres
DB_PASSWORD=your_password
```

### NodeJS (.env)
```
SERPAPI_KEY=your_serpapi_key
GEMINI_API_KEY=your_gemini_key
LARAVEL_API_URL=http://localhost:8000/api
```

### React (.env)
```
VITE_API_URL=http://localhost:8000/api
```

## Tech Stack

- **Backend**: Laravel 11, PHP 8.2
- **Scripts**: Node.js, Axios, Cheerio, SerpAPI, Google Gemini
- **Frontend**: React 18, Vite, TailwindCSS, Framer Motion
- **Database**: PostgreSQL

## License

MIT License
