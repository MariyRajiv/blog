import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Filter,
  Grid3X3,
  List,
  SlidersHorizontal,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import ArticleCard from '../components/ArticleCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Toast, { useToast } from '../components/Toast';
import { articlesApi } from '../api';

export default function Articles() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [meta, setMeta] = useState({});
  const { toast, showToast, hideToast } = useToast();

  useEffect(() => {
    loadArticles();
  }, [currentPage, filterStatus, sortBy, sortOrder]);

  const loadArticles = async () => {
    try {
      setLoading(true);
      const params = {
        page: currentPage,
        per_page: 12,
        sort_by: sortBy,
        sort_order: sortOrder,
      };

      if (filterStatus !== 'all') {
        params.enriched = filterStatus === 'enriched';
      }

      if (searchQuery) {
        params.search = searchQuery;
      }

      const response = await articlesApi.getAll(params);
      if (response.success) {
        setArticles(response.data);
        setMeta(response.meta);
      }
    } catch (error) {
      console.error('Failed to load articles:', error);
      showToast('Failed to load articles', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    loadArticles();
  };

  const handleRefresh = () => {
    loadArticles();
    showToast('Articles refreshed', 'success');
  };

  return (
    <div className="space-y-6">
      <Toast toast={toast} onClose={hideToast} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold gradient-text mb-2">Articles</h1>
          <p className="text-dark-400">
            Manage and view all your blog articles
          </p>
        </div>
        <button
          onClick={handleRefresh}
          className="btn-secondary flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Filters & Search */}
      <div className="glass rounded-2xl p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles..."
                className="input-glass pl-12 pr-4"
              />
            </div>
          </form>

          {/* Filters */}
          <div className="flex flex-wrap gap-3">
            {/* Status Filter */}
            <div className="relative">
              <select
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value);
                  setCurrentPage(1);
                }}
                className="appearance-none input-glass pr-10 cursor-pointer"
              >
                <option value="all">All Status</option>
                <option value="enriched">Enriched</option>
                <option value="original">Original</option>
              </select>
              <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400 pointer-events-none" />
            </div>

            {/* Sort */}
            <div className="relative">
              <select
                value={`${sortBy}-${sortOrder}`}
                onChange={(e) => {
                  const [by, order] = e.target.value.split('-');
                  setSortBy(by);
                  setSortOrder(order);
                  setCurrentPage(1);
                }}
                className="appearance-none input-glass pr-10 cursor-pointer"
              >
                <option value="created_at-desc">Newest First</option>
                <option value="created_at-asc">Oldest First</option>
                <option value="title-asc">Title A-Z</option>
                <option value="title-desc">Title Z-A</option>
              </select>
              <SlidersHorizontal className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-400 pointer-events-none" />
            </div>

            {/* View Mode Toggle */}
            <div className="flex rounded-xl overflow-hidden border border-dark-600/50">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-3 transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-primary-500/20 text-primary-400'
                    : 'bg-dark-800/50 text-dark-400 hover:text-white'
                }`}
              >
                <Grid3X3 className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-3 transition-colors ${
                  viewMode === 'list'
                    ? 'bg-primary-500/20 text-primary-400'
                    : 'bg-dark-800/50 text-dark-400 hover:text-white'
                }`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Articles */}
      {loading ? (
        <LoadingSpinner text="Loading articles..." />
      ) : articles.length === 0 ? (
        <EmptyState
          title="No Articles Found"
          description={
            searchQuery
              ? 'Try adjusting your search or filters'
              : 'Start by scraping some blog content from the dashboard'
          }
        />
      ) : (
        <>
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {articles.map((article, index) => (
                <ArticleCard key={article.id} article={article} index={index} />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {articles.map((article, index) => (
                <ArticleListItem key={article.id} article={article} index={index} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {meta.last_page > 1 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-center gap-2 pt-6"
            >
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg bg-dark-800/50 border border-dark-700/50
                         disabled:opacity-50 disabled:cursor-not-allowed
                         hover:bg-dark-700/50 transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, meta.last_page) }, (_, i) => {
                  let page;
                  if (meta.last_page <= 5) {
                    page = i + 1;
                  } else if (currentPage <= 3) {
                    page = i + 1;
                  } else if (currentPage >= meta.last_page - 2) {
                    page = meta.last_page - 4 + i;
                  } else {
                    page = currentPage - 2 + i;
                  }

                  return (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-10 h-10 rounded-lg font-medium transition-all ${
                        currentPage === page
                          ? 'bg-primary-500 text-white'
                          : 'bg-dark-800/50 text-dark-300 hover:bg-dark-700/50'
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setCurrentPage((p) => Math.min(meta.last_page, p + 1))}
                disabled={currentPage === meta.last_page}
                className="p-2 rounded-lg bg-dark-800/50 border border-dark-700/50
                         disabled:opacity-50 disabled:cursor-not-allowed
                         hover:bg-dark-700/50 transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </motion.div>
          )}

          {/* Results Info */}
          <p className="text-center text-dark-400 text-sm">
            Showing {articles.length} of {meta.total} articles
          </p>
        </>
      )}
    </div>
  );
}

// List View Item Component
function ArticleListItem({ article, index }) {
  const isEnriched = article.is_enriched;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
    >
      <a href={`/articles/${article.id}`}>
        <div className="glass rounded-xl p-4 card-hover flex items-center gap-4">
          {/* Thumbnail */}
          <div className="w-20 h-20 rounded-lg bg-dark-700 overflow-hidden flex-shrink-0">
            {article.featured_image ? (
              <img
                src={article.featured_image}
                alt={article.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-dark-500">
                <span className="text-2xl font-bold">
                  {article.title.charAt(0)}
                </span>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h3 className="text-white font-medium truncate mb-1">
                  {article.title}
                </h3>
                <p className="text-dark-400 text-sm line-clamp-1">
                  {article.excerpt}
                </p>
              </div>
              {isEnriched ? (
                <span className="badge badge-success flex-shrink-0">Enriched</span>
              ) : (
                <span className="badge badge-warning flex-shrink-0">Original</span>
              )}
            </div>
          </div>
        </div>
      </a>
    </motion.div>
  );
}
