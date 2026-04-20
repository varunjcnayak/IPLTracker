import { motion, AnimatePresence } from 'framer-motion';
import { useEffect } from 'react';
import { PlayerRow } from './PlayerRow';
import { LoadingSpinner } from '../common/LoadingSpinner';

export function PlayerStatsModal({ team, players, loadingPlayers, onClose }) {
    // Close on Escape
    useEffect(() => {
        const handler = (e) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [onClose]);

    // Prevent body scroll while open
    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => { document.body.style.overflow = ''; };
    }, []);

    const totalRosterPts = players
        ? players.reduce((sum, p) => sum + (p.totalPoints || 0), 0)
        : 0;

    return (
        <AnimatePresence>
            {/* Backdrop */}
            <motion.div
                key="backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="fixed inset-0 z-50"
                style={{ background: 'rgba(4,5,14,0.85)', backdropFilter: 'blur(8px)' }}
                aria-hidden="true"
            />

            {/* Panel */}
            <motion.div
                key="panel"
                initial={{ opacity: 0, y: '100%' }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: '100%' }}
                transition={{ type: 'spring', damping: 30, stiffness: 280 }}
                className="fixed inset-x-0 bottom-0 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 z-50 w-full sm:w-[640px] sm:max-w-[95vw]"
                style={{ maxHeight: '88vh' }}
                role="dialog"
                aria-modal="true"
                aria-label={`${team?.teamName || team?.owner}'s roster`}
            >
                <div
                    className="flex flex-col rounded-t-2xl sm:rounded-2xl overflow-hidden"
                    style={{
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-dimmed)',
                        maxHeight: '88vh',
                    }}
                >
                    {/* Header */}
                    <div
                        className="flex items-start justify-between p-5 shrink-0"
                        style={{ borderBottom: '1px solid var(--border-dimmed)' }}
                    >
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-xl">🏏</span>
                                <h2
                                    className="font-black text-xl sm:text-2xl"
                                    style={{ fontFamily: 'Rajdhani, sans-serif', color: 'var(--text-primary)' }}
                                >
                                    {team?.teamName || team?.owner}
                                </h2>
                                {/* Rank badge inline */}
                                <span
                                    className="text-xs font-bold px-2 py-0.5 rounded-full"
                                    style={{
                                        background: team?.rank === 1 ? 'var(--accent-gold)' : 'rgba(0,212,255,0.12)',
                                        color: team?.rank === 1 ? '#1A0A00' : 'var(--accent-cyan)',
                                    }}
                                >
                                    #{team?.rank}
                                </span>
                            </div>
                            {team?.owner && team?.teamName && (
                                <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>@{team.owner}</p>
                            )}

                            {/* Quick stats row */}
                            <div className="flex items-center gap-4 mt-3 flex-wrap">
                                <StatPill label="Final" value={team?.finalScore?.toFixed(1)} color="var(--accent-cyan)" />
                                <StatPill label="Roster Σ" value={totalRosterPts.toFixed(1)} color="var(--accent-green)" />
                                {team?.captain && <StatPill label="C" value={team.captain} color="var(--accent-gold)" />}
                                {team?.viceCaptain && <StatPill label="VC" value={team.viceCaptain} color="var(--accent-silver)" />}
                            </div>
                        </div>

                        <button
                            onClick={onClose}
                            className="rounded-full w-9 h-9 flex items-center justify-center text-xl shrink-0 transition-all hover:scale-110"
                            style={{ background: 'var(--bg-elevated)', color: 'var(--text-secondary)' }}
                            aria-label="Close"
                        >
                            ✕
                        </button>
                    </div>

                    {/* Player list */}
                    <div className="overflow-y-auto flex-1 px-2 py-3">
                        {loadingPlayers && <LoadingSpinner message="Loading roster…" />}

                        {!loadingPlayers && players && players.length === 0 && (
                            <div className="text-center py-12" style={{ color: 'var(--text-muted)' }}>
                                <div className="text-4xl mb-3">🤷</div>
                                <p className="text-sm">No players found for this team.</p>
                                <p className="text-xs mt-2 max-w-xs mx-auto" style={{ color: 'var(--text-muted)' }}>
                                    Make sure the "Owner" column in your Master sheet exactly matches the Team name shown here.
                                </p>
                            </div>
                        )}

                        {!loadingPlayers && players && players.length > 0 &&
                            players
                                .sort((a, b) => b.totalPoints - a.totalPoints)
                                .map((player, i) => (
                                    <PlayerRow
                                        key={player.playerName + i}
                                        player={player}
                                        index={i}
                                        captainName={team?.captain}
                                        viceCaptainName={team?.viceCaptain}
                                    />
                                ))
                        }
                    </div>

                    {/* Footer */}
                    {players && players.length > 0 && (
                        <div
                            className="p-4 text-center shrink-0 text-xs"
                            style={{ borderTop: '1px solid var(--border-dimmed)', color: 'var(--text-muted)' }}
                        >
                            {players.length} player{players.length !== 1 ? 's' : ''} · Sorted by points
                        </div>
                    )}
                </div>
            </motion.div>
        </AnimatePresence>
    );
}

function StatPill({ label, value, color }) {
    return (
        <div className="flex items-center gap-1.5">
            <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</span>
            <span className="text-sm font-bold" style={{ color, fontFamily: 'Rajdhani, sans-serif' }}>{value}</span>
        </div>
    );
}
