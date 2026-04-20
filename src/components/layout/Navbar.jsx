import { motion } from 'framer-motion';

export function Navbar({ lastUpdated, onRefresh, loading }) {
    const timeStr = lastUpdated
        ? lastUpdated.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
        : null;

    return (
        <header
            className="sticky top-0 z-40 w-full"
            style={{
                background: 'rgba(8,9,26,0.85)',
                backdropFilter: 'blur(20px)',
                borderBottom: '1px solid var(--border-dimmed)',
            }}
        >
            <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-4">

                {/* Logo + Title */}
                <div className="flex items-center gap-3">
                    <span className="text-2xl select-none">🏏</span>
                    <div>
                        <h1
                            className="font-bold text-base leading-none tracking-wide"
                            style={{ fontFamily: 'Rajdhani, sans-serif', color: 'var(--text-primary)', letterSpacing: '0.06em' }}
                        >
                            IPL FANTASY
                        </h1>
                        <span className="text-xs" style={{ color: 'var(--accent-cyan)', letterSpacing: '0.12em' }}>
                            PRIVATE LEAGUE
                        </span>
                    </div>
                </div>

                {/* Right controls */}
                <div className="flex items-center gap-3">
                    {timeStr && (
                        <span className="hidden sm:block text-xs" style={{ color: 'var(--text-muted)' }}>
                            Updated {timeStr}
                        </span>
                    )}
                    <motion.button
                        onClick={onRefresh}
                        disabled={loading}
                        whileHover={{ scale: loading ? 1 : 1.06 }}
                        whileTap={{ scale: loading ? 1 : 0.95 }}
                        title="Refresh data"
                        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                        style={{
                            background: 'rgba(0,212,255,0.1)',
                            color: 'var(--accent-cyan)',
                            border: '1px solid rgba(0,212,255,0.2)',
                            opacity: loading ? 0.5 : 1,
                        }}
                    >
                        <motion.span
                            animate={loading ? { rotate: 360 } : { rotate: 0 }}
                            transition={loading ? { repeat: Infinity, duration: 1, ease: 'linear' } : {}}
                        >
                            ↻
                        </motion.span>
                        <span className="hidden sm:inline">Refresh</span>
                    </motion.button>
                </div>
            </div>
        </header>
    );
}
