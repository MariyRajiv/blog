# BeyondChats Scraper

A full-stack blog scraper application built with Laravel backend, PostgreSQL database, and React/Next.js frontend.

## Phases

- **Phase 1**: Laravel Backend + PostgreSQL + BeyondChats Scraper + CRUD APIs (Current)
- **Phase 2**: Node.js Scripts (Google Scraper, AI Enhancement)
- **Phase 3**: React Frontend Integration

## Quick Start

### Prerequisites

- PHP 8.2+
- Composer
- PostgreSQL 13+
- Node.js 18+ (for Phase 3)

### Backend Setup (Laravel)

```bash
# Navigate to backend directory
cd backend/laravel

# Install dependencies
composer install

# Copy environment file
cp .env.example .env

# Edit .env with your database credentials
# Required: DB_CONNECTION, DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME, DB_PASSWORD

# Generate app key
php artisan key:generate

# Run migrations
php artisan migrate

# (Optional) Seed test data
php artisan db:seed

# Start development server
php artisan serve

# Server runs at http://localhost:8000
```

### Database Setup

Create a PostgreSQL database for the application:

```sql
CREATE DATABASE beyondchats_scraper;
```

Update your `.env` file with the correct database credentials:

```env
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=beyondchats_scraper
DB_USERNAME=your_username
DB_PASSWORD=your_password
```

### Running the Scraper

```bash
# Scrape articles from BeyondChats
php artisan scraper:beyondchats

# Scrape multiple pages
php artisan scraper:beyondchats --pages=3
```

The scraper will:
1. Fetch the BeyondChats blog page(s)
2. Extract article information (title, content, author, date, URL)
3. Store articles in the database
4. Skip duplicates based on URL
5. Log results to console and storage/logs/laravel.log

### API Endpoints

All API endpoints are prefixed with `/api/`.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/articles` | List all articles (paginated) |
| GET | `/api/articles/{id}` | Get single article |
| POST | `/api/articles` | Create new article |
| PUT | `/api/articles/{id}` | Update article |
| DELETE | `/api/articles/{id}` | Delete article |

#### Example Requests

**List all articles:**
```bash
curl http://localhost:8000/api/articles
```

**With pagination:**
```bash
curl http://localhost:8000/api/articles?page=1&per_page=10
```

**Filter by source:**
```bash
curl http://localhost:8000/api/articles?source=beyondchats
```

**Get single article:**
```bash
curl http://localhost:8000/api/articles/{id}
```

**Create article:**
```bash
curl -X POST http://localhost:8000/api/articles \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Example Article",
    "content": "Article content here...",
    "url": "https://example.com/article",
    "author": "John Doe"
  }'
```

**Update article:**
```bash
curl -X PUT http://localhost:8000/api/articles/{id} \
  -H "Content-Type: application/json" \
  -d '{"title": "Updated Title"}'
```

**Delete article:**
```bash
curl -X DELETE http://localhost:8000/api/articles/{id}
```

### API Response Format

**Success:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful"
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error description",
  "error": "ErrorClass"
}
```

**List Response:**
```json
{
  "data": [ ... ],
  "links": { ... },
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

## Testing

Run the test suite:

```bash
cd backend/laravel

# Run all tests
php artisan test

# Run with coverage
php artisan test --coverage
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `APP_NAME` | Application name | BeyondChats Scraper |
| `APP_ENV` | Environment | local |
| `APP_DEBUG` | Debug mode | true |
| `APP_URL` | Application URL | http://localhost:8000 |
| `DB_CONNECTION` | Database driver | pgsql |
| `DB_HOST` | Database host | 127.0.0.1 |
| `DB_PORT` | Database port | 5432 |
| `DB_DATABASE` | Database name | beyondchats_scraper |
| `DB_USERNAME` | Database username | postgres |
| `DB_PASSWORD` | Database password | password |
| `CORS_ALLOWED_ORIGINS` | CORS origins | http://localhost:3000 |
| `GEMINI_API_KEY` | Gemini API key (Phase 2) | - |
| `SERPAPI_KEY` | SerpAPI key (Phase 2) | - |

## Project Structure

```
blog/
├── backend/
│   └── laravel/              # Laravel backend application
├── scripts/
│   └── nodejs/               # Node.js scripts (Phase 2)
├── frontend/
│   └── react/                # React frontend (Phase 3)
├── docs/
│   └── architecture-diagram.md
├── .gitignore
└── README.md
```

## External API Keys

For Phase 2, the following API keys are configured in `.env.example`:

- **Gemini API Key**: `AIzaSyAb-qBsUCMagDkdLqkEuv1HXLVc-qU27v4`
- **SerpAPI Key**: `MifYFaXfWY4Vv5Woca7mwmCD`

## License

MIT License
