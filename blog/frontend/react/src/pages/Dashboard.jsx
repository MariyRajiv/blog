import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FileText,
  Sparkles,
  Clock,
  TrendingUp,
  RefreshCw,
  ArrowRight,
  Download,
  Zap,
} from 'lucide-react';
import StatsCard from '../components/StatsCard';
import ArticleCard from '../components/ArticleCard';
import LoadingSpinner from '../components/LoadingSpinner';
import Toast, { useToast } from '../components/Toast';
import { statsApi, articlesApi, scrapingApi } from '../api';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentArticles, setRecentArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scraping, setScraping] = useState(false);
  const { toast, showToast, hideToast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [statsRes, articlesRes] = await Promise.all([
        statsApi.getStats(),
        articlesApi.getAll({ per_page: 6, sort_by: 'created_at', sort_order: 'desc' }),
      ]);

      if (statsRes.success) {
        setStats(statsRes.data);
      }

      if (articlesRes.success) {
        setRecentArticles(articlesRes.data);
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      showToast('Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleScrape = async () => {
    try {
      setScraping(true);
      const response = await scrapingApi.scrape();
      if (response.success) {
        showToast(response.message, 'success');
        loadData(); // Refresh data
      }
    } catch (error) {
      console.error('Scraping failed:', error);
      showToast('Scraping failed. Please try again.', 'error');
    } finally {
      setScraping(false);
    }
  };

  if (loading) {
    return <LoadingSpinner text="Loading dashboard..." />;
  }

  return (
    <div className="space-y-8">
      <Toast toast={toast} onClose={hideToast} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold gradient-text mb-2">Dashboard</h1>
          <p className="text-dark-400">Overview of your blog content management system</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleScrape}
            disabled={scraping}
            className="btn-primary flex items-center gap-2"
          >
            {scraping ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <Download className="w-5 h-5" />
            )}
            {scraping ? 'Scraping...' : 'Scrape Blogs'}
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Articles"
          value={stats?.total || 0}
          icon={FileText}
          gradient="blue"
          delay={0}
        />
        <StatsCard
          title="Enriched"
          value={stats?.enriched || 0}
          icon={Sparkles}
          gradient="purple"
          delay={0.1}
        />
        <StatsCard
          title="Pending Enrichment"
          value={stats?.not_enriched || 0}
          icon={Clock}
          gradient="orange"
          delay={0.2}
        />
        <StatsCard
          title="Enrichment Rate"
          value={stats?.total > 0 ? `${Math.round((stats?.enriched / stats?.total) * 100)}%` : '0%'}
          icon={TrendingUp}
          gradient="green"
          delay={0.3}
        />
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        {/* Scrape Action Card */}
        <div className="glass rounded-2xl p-6 card-hover">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 shadow-lg shadow-cyan-500/25">
              <Download className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white mb-2">Scrape New Content</h3>
              <p className="text-dark-400 text-sm mb-4">
                Fetch the latest 5 blog posts from BeyondChats and add them to your database.
              </p>
              <button
                onClick={handleScrape}
                disabled={scraping}
                className="btn-secondary text-sm flex items-center gap-2"
              >
                {scraping ? 'Scraping...' : 'Start Scraping'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Enrich Action Card */}
        <Link to="/enrichment" className="block">
          <div className="glass rounded-2xl p-6 card-hover h-full">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 shadow-lg shadow-purple-500/25">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-white mb-2">AI Content Enrichment</h3>
                <p className="text-dark-400 text-sm mb-4">
                  Enhance articles with AI-powered rewriting using Gemini and add citations from related sources.
                </p>
                <span className="btn-secondary text-sm inline-flex items-center gap-2">
                  Go to Enrichment
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </div>
        </Link>
      </motion.div>

      {/* Recent Articles */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-white">Recent Articles</h2>
          <Link
            to="/articles"
            className="text-primary-400 hover:text-primary-300 text-sm flex items-center gap-1"
          >
            View All
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {recentArticles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentArticles.map((article, index) => (
              <ArticleCard key={article.id} article={article} index={index} />
            ))}
          </div>
        ) : (
          <div className="glass rounded-2xl p-12 text-center">
            <FileText className="w-12 h-12 text-dark-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">No Articles Yet</h3>
            <p className="text-dark-400 mb-6">
              Start by scraping blog content from BeyondChats
            </p>
            <button
              onClick={handleScrape}
              disabled={scraping}
              className="btn-primary"
            >
              {scraping ? 'Scraping...' : 'Scrape Now'}
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
