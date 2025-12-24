# Architecture Diagram

## System Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              BLOG CMS MONOREPO                               │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                                FRONTEND LAYER                                │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                         React Application                              │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   │  │
│  │  │  Dashboard  │  │  Articles   │  │   Editor    │  │  Enrichment │   │  │
│  │  │    View     │  │    Grid     │  │    View     │  │    Panel    │   │  │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘   │  │
│  │                                                                        │  │
│  │  Tech: React 18 + Vite + TailwindCSS + Framer Motion                  │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      │ REST API (JSON)
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                                BACKEND LAYER                                 │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                        Laravel API Server                              │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   │  │
│  │  │ Controllers │  │   Models    │  │  Services   │  │  Migrations │   │  │
│  │  │             │  │             │  │             │  │             │   │  │
│  │  │ - Article   │  │ - Article   │  │ - Scraper   │  │ - articles  │   │  │
│  │  │ - Scraper   │  │ - Citation  │  │ - API       │  │ - citations │   │  │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘   │  │
│  │                                                                        │  │
│  │  Tech: Laravel 11 + PHP 8.2 + PostgreSQL                              │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                    NodeJS Enrichment Scripts                           │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   │  │
│  │  │   SerpAPI   │  │   Scraper   │  │   Gemini    │  │  Publisher  │   │  │
│  │  │   Service   │  │   Service   │  │   Service   │  │   Service   │   │  │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘   │  │
│  │                                                                        │  │
│  │  Tech: Node.js 18 + Axios + Cheerio + Google AI SDK                   │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                                DATA LAYER                                    │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                           PostgreSQL                                   │  │
│  │  ┌─────────────────────────────────────────────────────────────────┐  │  │
│  │  │  articles                                                        │  │  │
│  │  │  - id (PK)                                                       │  │  │
│  │  │  - title                                                         │  │  │
│  │  │  - content                                                       │  │  │
│  │  │  - original_url                                                  │  │  │
│  │  │  - enriched_content                                              │  │  │
│  │  │  - is_enriched                                                   │  │  │
│  │  │  - published_at                                                  │  │  │
│  │  │  - created_at / updated_at                                       │  │  │
│  │  └─────────────────────────────────────────────────────────────────┘  │  │
│  │  ┌─────────────────────────────────────────────────────────────────┐  │  │
│  │  │  citations                                                       │  │  │
│  │  │  - id (PK)                                                       │  │  │
│  │  │  - article_id (FK)                                               │  │  │
│  │  │  - source_title                                                  │  │  │
│  │  │  - source_url                                                    │  │  │
│  │  │  - snippet                                                       │  │  │
│  │  │  - created_at / updated_at                                       │  │  │
│  │  └─────────────────────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘

## Data Flow

### Phase 1: Initial Scraping
```
BeyondChats.com/blogs/
        │
        ▼ (HTTP GET)
┌───────────────┐
│ Laravel       │
│ ScraperService│
└───────────────┘
        │
        ▼ (Insert)
┌───────────────┐
│  PostgreSQL   │
│   articles    │
└───────────────┘
```

### Phase 2: Content Enrichment
```
┌───────────────┐     ┌───────────────┐     ┌───────────────┐
│ Fetch Latest  │────▶│ Search Google │────▶│ Scrape Top 2  │
│   Article     │     │  (SerpAPI)    │     │   Articles    │
└───────────────┘     └───────────────┘     └───────────────┘
                                                    │
                                                    ▼
┌───────────────┐     ┌───────────────┐     ┌───────────────┐
│   Republish   │◀────│ Rewrite with  │◀────│ Process with  │
│ with Citations│     │   Gemini AI   │     │   Context     │
└───────────────┘     └───────────────┘     └───────────────┘
```

### Phase 3: User Interface
```
┌───────────────────────────────────────────────────────────┐
│                      React Frontend                        │
│  ┌─────────────────┐  ┌─────────────────────────────────┐ │
│  │   Article List  │  │      Article Comparison         │ │
│  │   - Original    │  │  ┌──────────┐  ┌──────────────┐ │ │
│  │   - Enriched    │  │  │ Original │  │   Enriched   │ │ │
│  │   - Status      │  │  │ Content  │  │   Content    │ │ │
│  └─────────────────┘  │  └──────────┘  │ + Citations  │ │ │
│                       │                └──────────────┘ │ │
│                       └─────────────────────────────────┘ │
└───────────────────────────────────────────────────────────┘
```

## API Endpoints

### Articles
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/articles` | List all articles |
| GET | `/api/articles/{id}` | Get single article |
| POST | `/api/articles` | Create new article |
| PUT | `/api/articles/{id}` | Update article |
| DELETE | `/api/articles/{id}` | Delete article |

### Scraping & Enrichment
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/scrape` | Trigger blog scraping |
| POST | `/api/articles/{id}/enrich` | Enrich specific article |

### Citations
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/articles/{id}/citations` | Get article citations |

## External Services

1. **SerpAPI** - Google search results
2. **Google Gemini** - AI content rewriting
3. **BeyondChats.com** - Source blog content
