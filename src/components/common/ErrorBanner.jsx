import { motion } from 'framer-motion';

export function ErrorBanner({ message, onRetry }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-xl my-12 glass-card p-6 flex flex-col items-center gap-4 text-center"
            style={{ borderColor: 'rgba(255,80,80,0.3)' }}
        >
            <div className="text-4xl">⚠️</div>
            <div>
                <p className="font-semibold" style={{ color: '#FF6B6B' }}>Failed to load data</p>
                <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>{message}</p>
                <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
                    Make sure your Google Sheet is published to the web as CSV and that the GIDs in your <code>.env.local</code> are correct.
                </p>
            </div>
            {onRetry && (
                <button
                    onClick={onRetry}
                    className="px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-200 hover:scale-105"
                    style={{ background: 'var(--accent-cyan)', color: '#08091A' }}
                >
                    Retry
                </button>
            )}
        </motion.div>
    );
}
