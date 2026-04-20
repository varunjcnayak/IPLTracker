import { AnimatePresence, motion } from 'framer-motion';
import { TeamCard } from './TeamCard';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { ErrorBanner } from '../common/ErrorBanner';

export function LeaderboardTable({ teams, loading, error, onRetry, onTeamClick }) {
    return (
        <section className="w-full max-w-3xl mx-auto px-4 pb-16">

            {/* Section header */}
            <div className="flex items-end justify-between mb-6">
                <div>
                    <h2
                        className="text-2xl sm:text-3xl font-black tracking-wide"
                        style={{ fontFamily: 'Rajdhani, sans-serif', color: 'var(--text-primary)' }}
                    >
                        🏆 STANDINGS
                    </h2>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                        Click any team to view their full roster
                    </p>
                </div>
                {teams && (
                    <span
                        className="text-sm font-semibold px-3 py-1 rounded-full"
                        style={{ background: 'rgba(0,212,255,0.1)', color: 'var(--accent-cyan)', border: '1px solid rgba(0,212,255,0.2)' }}
                    >
                        {teams.length} teams
                    </span>
                )}
            </div>

            {/* States */}
            {loading && !teams && <LoadingSpinner />}
            {error && <ErrorBanner message={error} onRetry={onRetry} />}

            {/* Staggered team cards */}
            {teams && (
                <AnimatePresence mode="wait">
                    <motion.div
                        key="leaderboard"
                        className="flex flex-col gap-3"
                    >
                        {teams.map((team, i) => (
                            <TeamCard
                                key={team.team || team.owner || i}
                                team={team}
                                index={i}
                                onClick={onTeamClick}
                            />
                        ))}
                    </motion.div>
                </AnimatePresence>
            )}

            {/* Summary footer stat bar */}
            {teams && teams.length > 0 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: teams.length * 0.06 + 0.3 }}
                    className="grid grid-cols-3 gap-3 mt-6"
                >
                    {[
                        { label: 'Leader', value: teams[0]?.teamName || teams[0]?.owner || '—' },
                        { label: 'Top Score', value: teams[0]?.finalScore?.toFixed(1) ?? '—' },
                        { label: 'Avg Score', value: (teams.reduce((s, t) => s + t.finalScore, 0) / teams.length).toFixed(1) },
                    ].map(({ label, value }) => (
                        <div
                            key={label}
                            className="glass-card p-3 text-center"
                        >
                            <div className="text-xs mb-1" style={{ color: 'var(--text-muted)' }}>{label}</div>
                            <div
                                className="font-bold text-sm truncate"
                                style={{ color: 'var(--accent-cyan)', fontFamily: 'Rajdhani, sans-serif' }}
                            >
                                {value}
                            </div>
                        </div>
                    ))}
                </motion.div>
            )}
        </section>
    );
}
