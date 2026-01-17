# BeyondChats Scraper - Architecture Documentation

## Phase 1 Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           BeyondChats Scraper                                │
│                                                                              │
│  ┌─────────────────────────────┐    ┌─────────────────────────────────────┐ │
│  │       Frontend (Phase 3)    │    │          Backend                    │ │
│  │                             │    │                                     │ │
│  │  ┌─────────────────────┐    │    │  ┌─────────────────────────────┐   │ │
│  │  │   Next.js/React     │    │    │  │     Laravel API Server      │   │ │
│  │  │   (Port 3000)       │    │    │  │     (Port 8000)             │   │ │
│  │  └──────────┬──────────┘    │    │  └──────────────┬──────────────┘   │ │
│  │             │               │    │                 │                   │ │
│  │             │ CORS          │    │    ┌────────────┴────────────┐     │ │
│  │             ▼               │    │    │                         │     │ │
│  │  ┌─────────────────────┐    │    │    ▼                         ▼     │ │
│  │  │   React Components  │    │    │  ┌─────────────┐   ┌────────────┐ │ │
│  │  │   - Article List    │    │    │  │ Controllers │   │   Models   │ │ │
│  │  │   - Article View    │    │    │  │ - CRUD API  │   │  - Article │ │ │
│  │  │   - Search UI       │    │    │  │ - Scraper   │   └────────────┘ │ │
│  │  └─────────────────────┘    │    │  └─────────────┘                  │ │
│  └─────────────────────────────┘    │                                     │ │
│                                     │  ┌─────────────────────────────┐   │ │
│                                     │  │        Database              │   │ │
│                                     │  │   PostgreSQL (5432)          │   │ │
│                                     │  │   - articles table           │   │ │
│                                     │  └─────────────────────────────┘   │ │
│                                     └─────────────────────────────────────┘ │
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                       External Services                              │   │
│  │                                                                       │   │
│  │  ┌──────────────────┐    ┌────────────────────────────────────────┐ │   │
│  │  │  BeyondChats     │    │  External APIs (Phase 2)               │ │   │
│  │  │  Blog (Scraper)  │    │  - Gemini API (AI processing)          │ │   │
│  │  │  https://...     │    │  - SerpAPI (Google search results)     │ │   │
│  │  └──────────────────┘    └────────────────────────────────────────┘ │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Technology Stack

### Backend (Laravel 11+)
- **Framework**: Laravel 11.x
- **Database**: PostgreSQL
- **HTTP Client**: Guzzle HTTP
- **HTML Parsing**: Symfony DomCrawler + CssSelector
- **API**: RESTful JSON endpoints

### Frontend (Phase 3)
- **Framework**: React / Next.js
- **Styling**: Tailwind CSS
- **Language**: TypeScript

### Database Schema

```sql
CREATE TABLE articles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(500) NOT NULL,
    content TEXT NOT NULL,
    url VARCHAR(2048) NOT NULL UNIQUE,
    source VARCHAR(50) DEFAULT 'beyondchats',
    author VARCHAR(255) NULL,
    published_at TIMESTAMP NULL,
    scraped_at TIMESTAMP NOT NULL,
    is_updated BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_articles_source ON articles(source);
CREATE INDEX idx_articles_published_at ON articles(published_at);
CREATE INDEX idx_articles_scraped_at ON articles(scraped_at);
CREATE INDEX idx_articles_source_published ON articles(source, published_at);
```

## API Endpoints

### Articles CRUD

| Method | Endpoint | Description | Request Body |
|--------|----------|-------------|--------------|
| GET | `/api/articles` | List all articles (paginated) | `?page=1&per_page=15&source=beyondchats` |
| GET | `/api/articles/{id}` | Get single article | - |
| POST | `/api/articles` | Create new article | `{title, content, url, source?, author?, published_at?}` |
| PUT | `/api/articles/{id}` | Update article | `{title?, content?, url?, ...}` |
| DELETE | `/api/articles/{id}` | Delete article | - |

### Scraper Command

```bash
# Scrape 1 page (default)
php artisan scraper:beyondchats

# Scrape multiple pages
php artisan scraper:beyondchats --pages=3
```

## Response Format

### Success Response
```json
{
    "success": true,
    "data": { ... },
    "message": "Operation completed successfully"
}
```

### Error Response
```json
{
    "success": false,
    "message": "Error description",
    "error": "ErrorClassName"
}
```

### Pagination Response (GET /api/articles)
```json
{
    "data": [
        { "id": "...", "title": "...", ... }
    ],
    "links": {
        "first": "...",
        "last": "...",
        "prev": null,
        "next": "..."
    },
    "meta": {
        "current_page": 1,
        "from": 1,
        "last_page": 5,
        "per_page": 15,
        "to": 15,
        "total": 75
    }
}
```

## Project Structure

```
blog/
├── backend/
│   └── laravel/
│       ├── app/
│       │   ├── Console/Commands/
│       │   │   └── ScrapeBeyondChatsArticles.php
│       │   ├── Http/
│       │   │   ├── Controllers/Api/
│       │   │   │   └── ArticleController.php
│       │   │   ├── Middleware/
│       │   │   │   └── EnableCors.php
│       │   │   └── Resources/
│       │   │       └── ArticleResource.php
│       │   ├── Models/
│       │   │   └── Article.php
│       │   └── Providers/
│       │       └── AppServiceProvider.php
│       ├── bootstrap/
│       ├── config/
│       ├── database/
│       │   ├── factories/
│       │   │   └── ArticleFactory.php
│       │   ├── migrations/
│       │   │   └── 2024_01_01_000000_create_articles_table.php
│       │   └── seeders/
│       │       └── ArticleSeeder.php
│       ├── public/
│       ├── routes/
│       │   └── api.php
│       ├── storage/
│       ├── tests/
│       │   ├── Feature/
│       │   │   └── ArticleApiTest.php
│       │   └── Unit/
│       ├── .env
│       ├── .env.example
│       ├── .gitignore
│       ├── artisan
│       ├── composer.json
│       ├── phpunit.xml
│       └── README.md
├── scripts/
│   └── nodejs/
├── frontend/
│   └── react/
├── docs/
│   └── architecture-diagram.md
├── .gitignore
└── README.md
```

## Data Flow

### Scraper Flow
```
1. Run: php artisan scraper:beyondchats --pages=1
                                    ↓
2. Fetch: https://beyondchats.com/blogs?page=1
                                    ↓
3. Parse HTML for article links
                                    ↓
4. For each article:
   - Fetch article page
   - Extract: title, content, author, published_date
   - Check for duplicates (URL)
   - Store in PostgreSQL
                                    ↓
5. Log results
```

### API Request Flow
```
Client (Frontend)
      ↓
CORS Middleware (Validate Origin)
      ↓
Route Matching (api.php)
      ↓
Controller (ArticleController)
      ↓
Validation (Request)
      ↓
Model (Article)
      ↓
Database (PostgreSQL)
      ↓
Response (JSON)
      ↓
Client
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `APP_NAME` | Application name | Yes |
| `APP_ENV` | Environment (local/production) | Yes |
| `APP_KEY` | Laravel encryption key | Yes |
| `APP_DEBUG` | Debug mode | Yes |
| `APP_URL` | Application URL | Yes |
| `DB_CONNECTION` | Database driver (pgsql) | Yes |
| `DB_HOST` | PostgreSQL host | Yes |
| `DB_PORT` | PostgreSQL port | Yes |
| `DB_DATABASE` | Database name | Yes |
| `DB_USERNAME` | Database username | Yes |
| `DB_PASSWORD` | Database password | Yes |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed origins | Yes |
| `GEMINI_API_KEY` | Gemini API key (Phase 2) | No |
| `SERPAPI_KEY` | SerpAPI key (Phase 2) | No |
