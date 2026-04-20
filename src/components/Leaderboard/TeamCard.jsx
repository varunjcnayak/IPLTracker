import { motion } from 'framer-motion';

/**
 * TeamCard — a single row in the leaderboard.
 * Handles rank styling (gold/silver/bronze), neon hover, C/VC badges.
 */
export function TeamCard({ team, index, onClick }) {
    const { rank, teamName, owner, captain, viceCaptain, finalScore, points, pointsDeducted } = team;

    const rankClass =
        rank === 1 ? 'rank-1' :
            rank === 2 ? 'rank-2' :
                rank === 3 ? 'rank-3' : 'rank-other';

    const rowGlow =
        rank === 1 ? 'rgba(255,215,0,0.08)' :
            rank === 2 ? 'rgba(192,192,192,0.06)' :
                rank === 3 ? 'rgba(205,127,50,0.06)' : 'transparent';

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.06, ease: 'easeOut' }}
            onClick={() => onClick(team)}
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onClick(team)}
            role="button"
            aria-label={`View ${teamName || owner}'s roster`}
            className="glass-card glass-card-hover cursor-pointer p-4 sm:p-5 flex items-center gap-4 group focus:outline-none focus:ring-2"
            style={{
                background: `linear-gradient(90deg, ${rowGlow} 0%, var(--bg-glass) 100%)`,
                '--tw-ring-color': 'var(--accent-cyan)',
            }}
        >
            {/* Rank badge */}
            <span className={`rank-badge ${rankClass} shrink-0`}>{rank}</span>

            {/* Team info */}
            <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2 flex-wrap">
                    <span
                        className="font-bold text-base sm:text-lg truncate"
                        style={{ fontFamily: 'Rajdhani, sans-serif', color: 'var(--text-primary)', letterSpacing: '0.03em' }}
                    >
                        {teamName || owner}
                    </span>
                    {owner && teamName && (
                        <span className="text-xs shrink-0" style={{ color: 'var(--text-muted)' }}>@{owner}</span>
                    )}
                </div>

                {/* C / VC */}
                <div className="flex items-center gap-3 mt-1 flex-wrap">
                    {captain && (
                        <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--accent-gold)' }}>
                            👑 <span className="font-medium">{captain}</span>
                            <span className="opacity-50 text-[10px]">2×</span>
                        </span>
                    )}
                    {viceCaptain && (
                        <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--accent-silver)' }}>
                            ⭐ <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>{viceCaptain}</span>
                            <span className="opacity-50 text-[10px]">1.5×</span>
                        </span>
                    )}
                </div>
            </div>

            {/* Score block */}
            <div className="text-right shrink-0">
                <div
                    className="font-black text-xl sm:text-2xl"
                    style={{
                        fontFamily: 'Rajdhani, sans-serif',
                        color: rank === 1 ? 'var(--accent-gold)' : 'var(--accent-cyan)',
                        textShadow: rank === 1 ? '0 0 16px rgba(255,215,0,0.4)' : '0 0 16px rgba(0,212,255,0.3)',
                    }}
                >
                    {finalScore.toFixed(1)}
                </div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>pts</div>
                {pointsDeducted > 0 && (
                    <div className="text-[10px] mt-1" style={{ color: '#FF6B6B' }}>
                        -{pointsDeducted} trades
                    </div>
                )}
            </div>

            {/* Arrow indicator */}
            <motion.div
                className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ color: 'var(--accent-cyan)' }}
            >
                →
            </motion.div>
        </motion.div>
    );
}
