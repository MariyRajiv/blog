import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Clock, Sparkles, ExternalLink, BookOpen } from 'lucide-react';

export default function ArticleCard({ article, index = 0 }) {
  const isEnriched = article.is_enriched;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.3 }}
      className="group"
    >
      <Link to={`/articles/${article.id}`}>
        <div className="h-full glass rounded-2xl overflow-hidden card-hover">
          {/* Image Placeholder or Featured Image */}
          <div className="relative h-48 bg-gradient-to-br from-dark-700 to-dark-800 overflow-hidden">
            {article.featured_image ? (
              <img
                src={article.featured_image}
                alt={article.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <BookOpen className="w-16 h-16 text-dark-600" />
              </div>
            )}

            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-dark-900/90 via-transparent to-transparent" />

            {/* Status Badge */}
            <div className="absolute top-4 right-4">
              {isEnriched ? (
                <span className="badge badge-success flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Enriched
                </span>
              ) : (
                <span className="badge badge-warning">Original</span>
              )}
            </div>

            {/* External Link */}
            {article.original_url && (
              <a
                href={article.original_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="absolute top-4 left-4 p-2 rounded-lg bg-dark-800/80 backdrop-blur-sm
                         text-dark-300 hover:text-white hover:bg-dark-700
                         transition-all duration-200"
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>

          {/* Content */}
          <div className="p-6">
            <h3 className="text-lg font-semibold text-white mb-2 line-clamp-2 group-hover:text-primary-400 transition-colors">
              {article.title}
            </h3>

            {article.excerpt && (
              <p className="text-dark-300 text-sm mb-4 line-clamp-3">
                {article.excerpt}
              </p>
            )}

            {/* Meta Info */}
            <div className="flex items-center justify-between text-xs text-dark-400">
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>
                  {article.published_at
                    ? format(new Date(article.published_at), 'MMM d, yyyy')
                    : format(new Date(article.created_at), 'MMM d, yyyy')}
                </span>
              </div>

              {article.author && (
                <span className="truncate max-w-[120px]">
                  By {article.author}
                </span>
              )}
            </div>

            {/* Citations Count */}
            {isEnriched && article.citations?.length > 0 && (
              <div className="mt-4 pt-4 border-t border-dark-700/50">
                <div className="flex items-center gap-2 text-xs text-primary-400">
                  <span className="px-2 py-1 rounded-lg bg-primary-500/10 border border-primary-500/20">
                    {article.citations.length} Citation{article.citations.length !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
