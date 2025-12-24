import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import {
  ArrowLeft,
  Calendar,
  User,
  ExternalLink,
  Sparkles,
  Link2,
  BookOpen,
  RefreshCw,
  Trash2,
  Edit3,
  ChevronDown,
  Quote,
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import Toast, { useToast } from '../components/Toast';
import { articlesApi } from '../api';

export default function ArticleView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('enriched');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [showCitations, setShowCitations] = useState(true);
  const { toast, showToast, hideToast } = useToast();

  useEffect(() => {
    loadArticle();
  }, [id]);

  useEffect(() => {
    if (article) {
      setActiveTab(article.is_enriched ? 'enriched' : 'original');
    }
  }, [article]);

  const loadArticle = async () => {
    try {
      setLoading(true);
      const response = await articlesApi.getById(id);
      if (response.success) {
        setArticle(response.data);
      }
    } catch (error) {
      console.error('Failed to load article:', error);
      showToast('Failed to load article', 'error');
      navigate('/articles');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      setDeleting(true);
      await articlesApi.delete(id);
      showToast('Article deleted successfully', 'success');
      navigate('/articles');
    } catch (error) {
      console.error('Failed to delete article:', error);
      showToast('Failed to delete article', 'error');
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const handleResetEnrichment = async () => {
    try {
      setResetting(true);
      await articlesApi.reset(id);
      showToast('Enrichment reset successfully', 'success');
      loadArticle();
    } catch (error) {
      console.error('Failed to reset enrichment:', error);
      showToast('Failed to reset enrichment', 'error');
    } finally {
      setResetting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading article..." />;
  }

  if (!article) {
    return null;
  }

  const displayContent = activeTab === 'enriched' && article.enriched_content
    ? article.enriched_content
    : article.content;

  return (
    <div className="max-w-6xl mx-auto">
      <Toast toast={toast} onClose={hideToast} />

      {/* Back Button & Actions */}
      <div className="flex items-center justify-between mb-6">
        <Link
          to="/articles"
          className="flex items-center gap-2 text-dark-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Articles
        </Link>

        <div className="flex items-center gap-3">
          {article.is_enriched && (
            <button
              onClick={handleResetEnrichment}
              disabled={resetting}
              className="btn-secondary flex items-center gap-2 text-sm"
            >
              {resetting ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4" />
              )}
              Reset Enrichment
            </button>
          )}
          <button
            onClick={() => setShowDeleteModal(true)}
            className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Article Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl overflow-hidden mb-6"
      >
        {/* Featured Image */}
        {article.featured_image && (
          <div className="relative h-64 md:h-80">
            <img
              src={article.featured_image}
              alt={article.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-dark-900/50 to-transparent" />
          </div>
        )}

        <div className={`p-6 md:p-8 ${article.featured_image ? '-mt-20 relative' : ''}`}>
          {/* Status Badge */}
          <div className="flex items-center gap-3 mb-4">
            {article.is_enriched ? (
              <span className="badge badge-success flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                AI Enriched
              </span>
            ) : (
              <span className="badge badge-warning">Original Content</span>
            )}
            {article.original_url && (
              <a
                href={article.original_url}
                target="_blank"
                rel="noopener noreferrer"
                className="badge badge-info flex items-center gap-1 hover:bg-primary-500/30 transition-colors"
              >
                <ExternalLink className="w-3 h-3" />
                Source
              </a>
            )}
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
            {article.title}
          </h1>

          {/* Meta Info */}
          <div className="flex flex-wrap items-center gap-4 text-dark-400 text-sm">
            {article.author && (
              <div className="flex items-center gap-2">
                <User className="w-4 h-4" />
                <span>{article.author}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>
                {article.published_at
                  ? format(new Date(article.published_at), 'MMMM d, yyyy')
                  : format(new Date(article.created_at), 'MMMM d, yyyy')}
              </span>
            </div>
            {article.enriched_at && (
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span>
                  Enriched {format(new Date(article.enriched_at), 'MMM d, yyyy')}
                </span>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2"
        >
          {/* Content Tabs (if enriched) */}
          {article.is_enriched && (
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => setActiveTab('enriched')}
                className={`px-4 py-2 rounded-xl font-medium transition-all ${
                  activeTab === 'enriched'
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                    : 'bg-dark-800/50 text-dark-300 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  Enriched Content
                </div>
              </button>
              <button
                onClick={() => setActiveTab('original')}
                className={`px-4 py-2 rounded-xl font-medium transition-all ${
                  activeTab === 'original'
                    ? 'bg-primary-500 text-white'
                    : 'bg-dark-800/50 text-dark-300 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  Original Content
                </div>
              </button>
            </div>
          )}

          {/* Content */}
          <div className="glass rounded-2xl p-6 md:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="prose-dark"
                dangerouslySetInnerHTML={{ __html: formatContent(displayContent) }}
              />
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Sidebar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          {/* Citations */}
          {article.is_enriched && article.citations?.length > 0 && (
            <div className="glass rounded-2xl overflow-hidden">
              <button
                onClick={() => setShowCitations(!showCitations)}
                className="w-full flex items-center justify-between p-4 border-b border-dark-700/50 hover:bg-dark-700/30 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Quote className="w-5 h-5 text-primary-400" />
                  <span className="font-semibold text-white">
                    Citations ({article.citations.length})
                  </span>
                </div>
                <ChevronDown
                  className={`w-5 h-5 text-dark-400 transition-transform ${
                    showCitations ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {showCitations && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="p-4 space-y-3">
                      {article.citations.map((citation, index) => (
                        <a
                          key={citation.id}
                          href={citation.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block p-3 rounded-xl bg-dark-800/50 hover:bg-dark-700/50 transition-colors group"
                        >
                          <div className="flex items-start gap-3">
                            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-500/20 text-primary-400 text-xs font-bold flex items-center justify-center">
                              {index + 1}
                            </span>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-sm font-medium text-white group-hover:text-primary-400 transition-colors line-clamp-2">
                                {citation.source_title}
                              </h4>
                              <p className="text-xs text-dark-400 mt-1 flex items-center gap-1">
                                <Link2 className="w-3 h-3" />
                                {citation.source_domain}
                              </p>
                              {citation.snippet && (
                                <p className="text-xs text-dark-400 mt-2 line-clamp-2">
                                  {citation.snippet}
                                </p>
                              )}
                            </div>
                          </div>
                        </a>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* Article Info */}
          <div className="glass rounded-2xl p-4">
            <h3 className="font-semibold text-white mb-4">Article Information</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-dark-400">ID</span>
                <span className="text-white">{article.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-400">Slug</span>
                <span className="text-white truncate max-w-[150px]">{article.slug}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-400">Status</span>
                <span className={article.is_enriched ? 'text-green-400' : 'text-yellow-400'}>
                  {article.is_enriched ? 'Enriched' : 'Original'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-400">Created</span>
                <span className="text-white">
                  {format(new Date(article.created_at), 'MMM d, yyyy')}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-400">Updated</span>
                <span className="text-white">
                  {format(new Date(article.updated_at), 'MMM d, yyyy')}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="glass rounded-2xl p-4">
            <h3 className="font-semibold text-white mb-4">Quick Actions</h3>
            <div className="space-y-2">
              {article.original_url && (
                <a
                  href={article.original_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full btn-secondary flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  View Original
                </a>
              )}
              {!article.is_enriched && (
                <Link
                  to="/enrichment"
                  className="w-full btn-primary flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  Enrich Article
                </Link>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Delete Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        title="Delete Article"
        size="sm"
      >
        <div className="text-center">
          <div className="p-4 rounded-full bg-red-500/10 w-fit mx-auto mb-4">
            <Trash2 className="w-8 h-8 text-red-400" />
          </div>
          <p className="text-dark-300 mb-6">
            Are you sure you want to delete "{article.title}"? This action cannot be undone.
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => setShowDeleteModal(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="px-6 py-3 bg-red-500 text-white font-semibold rounded-xl
                       hover:bg-red-600 active:scale-95 transition-all duration-200
                       disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// Helper function to format content
function formatContent(content) {
  if (!content) return '';

  // If content is already HTML, return it
  if (content.includes('<p>') || content.includes('<h') || content.includes('<div>')) {
    return content;
  }

  // Convert plain text to paragraphs
  return content
    .split('\n\n')
    .filter(p => p.trim())
    .map(p => `<p>${p.trim()}</p>`)
    .join('\n');
}
