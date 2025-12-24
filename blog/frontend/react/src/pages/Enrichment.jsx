import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import {
  Sparkles,
  Clock,
  CheckCircle2,
  Zap,
  ArrowRight,
  RefreshCw,
  Info,
  ExternalLink,
  Quote,
  FileText,
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import Toast, { useToast } from '../components/Toast';
import { enrichmentApi, articlesApi } from '../api';

export default function Enrichment() {
  const [activeTab, setActiveTab] = useState('pending');
  const [pendingArticles, setPendingArticles] = useState([]);
  const [enrichedArticles, setEnrichedArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const { toast, showToast, hideToast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [pendingRes, enrichedRes] = await Promise.all([
        enrichmentApi.getPending(),
        enrichmentApi.getEnriched(),
      ]);

      if (pendingRes.success) {
        setPendingArticles(pendingRes.data);
      }

      if (enrichedRes.success) {
        setEnrichedArticles(enrichedRes.data);
      }
    } catch (error) {
      console.error('Failed to load enrichment data:', error);
      showToast('Failed to load enrichment data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleResetEnrichment = async (articleId) => {
    try {
      await articlesApi.reset(articleId);
      showToast('Enrichment reset successfully', 'success');
      loadData();
    } catch (error) {
      console.error('Failed to reset enrichment:', error);
      showToast('Failed to reset enrichment', 'error');
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading enrichment data..." />;
  }

  return (
    <div className="space-y-6">
      <Toast toast={toast} onClose={hideToast} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold gradient-text mb-2">AI Enrichment</h1>
          <p className="text-dark-400">
            Enhance your articles with AI-powered content enrichment
          </p>
        </div>
        <button
          onClick={loadData}
          className="btn-secondary flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Info Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-6 border-l-4 border-primary-500"
      >
        <div className="flex items-start gap-4">
          <div className="p-2 rounded-lg bg-primary-500/20">
            <Info className="w-5 h-5 text-primary-400" />
          </div>
          <div>
            <h3 className="font-semibold text-white mb-1">How Enrichment Works</h3>
            <p className="text-dark-300 text-sm">
              The enrichment process uses SerpAPI to search for related articles, scrapes the top 2 results,
              and uses Google Gemini AI to rewrite your content with additional insights and citations.
              Run the Node.js enrichment script to enrich pending articles.
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2 text-dark-400">
                <div className="w-2 h-2 rounded-full bg-cyan-400" />
                <span>Search via SerpAPI</span>
              </div>
              <div className="flex items-center gap-2 text-dark-400">
                <div className="w-2 h-2 rounded-full bg-purple-400" />
                <span>Scrape related articles</span>
              </div>
              <div className="flex items-center gap-2 text-dark-400">
                <div className="w-2 h-2 rounded-full bg-pink-400" />
                <span>Rewrite with Gemini AI</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-xl p-4 flex items-center gap-4"
        >
          <div className="p-3 rounded-xl bg-orange-500/20">
            <Clock className="w-6 h-6 text-orange-400" />
          </div>
          <div>
            <p className="text-dark-400 text-sm">Pending</p>
            <p className="text-2xl font-bold text-white">{pendingArticles.length}</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-xl p-4 flex items-center gap-4"
        >
          <div className="p-3 rounded-xl bg-green-500/20">
            <CheckCircle2 className="w-6 h-6 text-green-400" />
          </div>
          <div>
            <p className="text-dark-400 text-sm">Enriched</p>
            <p className="text-2xl font-bold text-white">{enrichedArticles.length}</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-xl p-4 flex items-center gap-4"
        >
          <div className="p-3 rounded-xl bg-purple-500/20">
            <Zap className="w-6 h-6 text-purple-400" />
          </div>
          <div>
            <p className="text-dark-400 text-sm">Completion Rate</p>
            <p className="text-2xl font-bold text-white">
              {pendingArticles.length + enrichedArticles.length > 0
                ? `${Math.round(
                    (enrichedArticles.length /
                      (pendingArticles.length + enrichedArticles.length)) *
                      100
                  )}%`
                : '0%'}
            </p>
          </div>
        </motion.div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-6 py-3 rounded-xl font-medium transition-all flex items-center gap-2 ${
            activeTab === 'pending'
              ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/25'
              : 'bg-dark-800/50 text-dark-300 hover:text-white'
          }`}
        >
          <Clock className="w-4 h-4" />
          Pending ({pendingArticles.length})
        </button>
        <button
          onClick={() => setActiveTab('enriched')}
          className={`px-6 py-3 rounded-xl font-medium transition-all flex items-center gap-2 ${
            activeTab === 'enriched'
              ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg shadow-green-500/25'
              : 'bg-dark-800/50 text-dark-300 hover:text-white'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          Enriched ({enrichedArticles.length})
        </button>
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'pending' ? (
          <motion.div
            key="pending"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {pendingArticles.length === 0 ? (
              <EmptyState
                icon={CheckCircle2}
                title="All Caught Up!"
                description="All articles have been enriched. Scrape more content from the dashboard to continue."
              />
            ) : (
              <div className="grid gap-4">
                {pendingArticles.map((article, index) => (
                  <PendingArticleCard key={article.id} article={article} index={index} />
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="enriched"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            {enrichedArticles.length === 0 ? (
              <EmptyState
                icon={Sparkles}
                title="No Enriched Articles Yet"
                description="Run the enrichment script to start enhancing your content with AI."
              />
            ) : (
              <div className="grid gap-4">
                {enrichedArticles.map((article, index) => (
                  <EnrichedArticleCard
                    key={article.id}
                    article={article}
                    index={index}
                    onReset={handleResetEnrichment}
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Instructions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="glass rounded-2xl p-6 mt-8"
      >
        <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5 text-primary-400" />
          How to Run Enrichment
        </h3>
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-dark-800/50">
            <p className="text-sm text-dark-300 mb-2">1. Navigate to the scripts directory:</p>
            <code className="text-primary-400 text-sm">cd backend/scripts/nodejs</code>
          </div>
          <div className="p-4 rounded-xl bg-dark-800/50">
            <p className="text-sm text-dark-300 mb-2">2. Install dependencies:</p>
            <code className="text-primary-400 text-sm">npm install</code>
          </div>
          <div className="p-4 rounded-xl bg-dark-800/50">
            <p className="text-sm text-dark-300 mb-2">3. Configure your API keys in .env:</p>
            <code className="text-primary-400 text-sm">SERPAPI_KEY=your_key<br/>GEMINI_API_KEY=your_key</code>
          </div>
          <div className="p-4 rounded-xl bg-dark-800/50">
            <p className="text-sm text-dark-300 mb-2">4. Run the enrichment:</p>
            <code className="text-primary-400 text-sm">npm run enrich</code>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// Pending Article Card Component
function PendingArticleCard({ article, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="glass rounded-xl p-4 card-hover"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <div className="p-3 rounded-xl bg-orange-500/10 flex-shrink-0">
            <Clock className="w-5 h-5 text-orange-400" />
          </div>
          <div className="min-w-0">
            <h3 className="font-medium text-white truncate">{article.title}</h3>
            <p className="text-sm text-dark-400">
              Created {format(new Date(article.created_at), 'MMM d, yyyy')}
            </p>
          </div>
        </div>
        <Link
          to={`/articles/${article.id}`}
          className="btn-ghost flex items-center gap-1 flex-shrink-0"
        >
          View
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </motion.div>
  );
}

// Enriched Article Card Component
function EnrichedArticleCard({ article, index, onReset }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="glass rounded-xl overflow-hidden"
    >
      <div
        className="p-4 cursor-pointer hover:bg-dark-700/30 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-1 min-w-0">
            <div className="p-3 rounded-xl bg-green-500/10 flex-shrink-0">
              <CheckCircle2 className="w-5 h-5 text-green-400" />
            </div>
            <div className="min-w-0">
              <h3 className="font-medium text-white truncate">{article.title}</h3>
              <div className="flex items-center gap-3 text-sm text-dark-400">
                <span>Enriched {format(new Date(article.enriched_at), 'MMM d, yyyy')}</span>
                {article.citations?.length > 0 && (
                  <span className="flex items-center gap-1">
                    <Quote className="w-3 h-3" />
                    {article.citations.length} citations
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onReset(article.id);
              }}
              className="p-2 rounded-lg hover:bg-dark-700/50 text-dark-400 hover:text-white transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <Link
              to={`/articles/${article.id}`}
              onClick={(e) => e.stopPropagation()}
              className="btn-ghost flex items-center gap-1"
            >
              View
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {expanded && article.citations?.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="border-t border-dark-700/50"
          >
            <div className="p-4 bg-dark-800/30">
              <h4 className="text-sm font-medium text-dark-300 mb-3">Citations Used</h4>
              <div className="space-y-2">
                {article.citations.map((citation, idx) => (
                  <a
                    key={citation.id}
                    href={citation.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-dark-700/50 transition-colors group"
                  >
                    <span className="w-5 h-5 rounded-full bg-primary-500/20 text-primary-400 text-xs font-bold flex items-center justify-center flex-shrink-0">
                      {idx + 1}
                    </span>
                    <span className="text-sm text-dark-300 group-hover:text-white truncate flex-1">
                      {citation.source_title}
                    </span>
                    <ExternalLink className="w-4 h-4 text-dark-500 group-hover:text-primary-400 flex-shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
