import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSheetData } from '../hooks/useSheetData';
import { fetchLeaderboard, fetchMasterRoster, fetchOwnership, fetchDailyPoints } from '../lib/sheetsApi';
import { Navbar } from '../components/layout/Navbar';
import { LeaderboardTable } from '../components/Leaderboard/LeaderboardTable';
import { PlayerStatsModal } from '../components/PlayerStatsModal/PlayerStatsModal';

export default function LeaderboardPage() {
    const [selectedTeam, setSelectedTeam] = useState(null);

    // Fetch leaderboard (auto-refresh every 5 minutes)
    const {
        data: lbData,
        loading: lbLoading,
        error: lbError,
        refetch: lbRefetch,
        lastUpdated,
    } = useSheetData('leaderboard', fetchLeaderboard);

    // Fetch master roster once
    const {
        data: masterRoster,
        loading: masterLoading,
    } = useSheetData('master', fetchMasterRoster);

    // Fetch ownership roster mapping once
    const {
        data: ownershipData,
        loading: ownershipLoading,
    } = useSheetData('ownership', fetchOwnership);

    // Fetch daily points once
    const {
        data: dailyPointsData,
        loading: dailyPointsLoading,
    } = useSheetData('dailyPoints', fetchDailyPoints);

    const leaderboardTeams = lbData?.teams;
    const caps = lbData?.caps;

    // Helper: Parse DD-MM-YYYY to timestamp
    const parseDateStr = (str) => {
        if (!str) return null;
        const parts = str.split('-');
        if (parts.length !== 3) return null;
        return new Date(parts[2], parts[1] - 1, parts[0]).getTime();
    };

    // Derive players for selected team using Ownership sheet mapping and Daily Points
    const teamPlayers = useMemo(() => {
        if (!selectedTeam || !masterRoster || !ownershipData) return null;

        // Try matching against any of the team's identifiers
        const identifiers = [
            (selectedTeam.team || '').toLowerCase(),
            (selectedTeam.teamName || '').toLowerCase(),
            (selectedTeam.owner || '').toLowerCase(),
        ].filter(Boolean);

        // Find all ownership records for this team
        const teamOwnerships = ownershipData.filter(o =>
            identifiers.includes(o.team.toLowerCase())
        );

        // Join with master roster and calculate daily points
        return teamOwnerships.map(op => {
            const opNameLower = op.playerName.toLowerCase();
            const masterPlayer = masterRoster.find(mp => mp.playerName.toLowerCase() === opNameLower) || {};

            let calculatedPoints = 0;
            let usedDailyPoints = false;

            if (dailyPointsData) {
                const dailyRow = dailyPointsData.find(d =>
                    (d['Player'] && d['Player'].toLowerCase() === opNameLower) ||
                    (d['Norm Name'] && d['Norm Name'].toLowerCase() === opNameLower)
                );

                if (dailyRow) {
                    usedDailyPoints = true;
                    // Start and End bounds
                    const startTs = op.startDate ? parseDateStr(op.startDate) : 0;
                    const endTs = op.endDate ? parseDateStr(op.endDate) : Infinity;

                    // Regex to check if column key is DD-MM-YYYY
                    const dateRegex = /^\d{2}-\d{2}-\d{4}$/;
                    Object.keys(dailyRow).forEach(key => {
                        const cellVal = String(key).trim();
                        if (dateRegex.test(cellVal)) {
                            const keyTs = parseDateStr(cellVal);
                            if (keyTs !== null && keyTs >= startTs && keyTs <= endTs) {
                                calculatedPoints += (parseFloat(dailyRow[key]) || 0);
                            }
                        }
                    });
                }
            }

            return {
                ...masterPlayer,
                playerName: op.playerName || masterPlayer.playerName, // strict original name
                startDate: op.startDate,
                endDate: op.endDate,
                totalPoints: usedDailyPoints ? calculatedPoints : (masterPlayer.totalPoints || 0)
            };
        });
    }, [selectedTeam, masterRoster, ownershipData, dailyPointsData]);

    const handleRefresh = () => { lbRefetch(); };
    const isRefreshing = lbLoading;

    return (
        <div className="min-h-screen flex flex-col">
            <Navbar onRefresh={handleRefresh} loading={isRefreshing} lastUpdated={lastUpdated} />

            {/* Hero banner */}
            <motion.section
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="text-center py-10 sm:py-14 px-4"
            >
                <div
                    className="inline-block text-xs font-semibold px-3 py-1 rounded-full mb-4"
                    style={{
                        background: 'rgba(0,212,255,0.1)',
                        color: 'var(--accent-cyan)',
                        border: '1px solid rgba(0,212,255,0.2)',
                        letterSpacing: '0.12em',
                    }}
                >
                    IPL 2025 — LIVE
                </div>
                <h1
                    className="text-4xl sm:text-6xl font-black mb-3 leading-none"
                    style={{ fontFamily: 'Rajdhani, sans-serif' }}
                >
                    <span style={{ color: 'var(--text-primary)' }}>FANTASY</span>{' '}
                    <span style={{
                        background: 'linear-gradient(90deg, var(--accent-cyan), var(--accent-gold))',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                    }}>
                        CRICKET
                    </span>
                </h1>
                <p className="text-sm sm:text-base max-w-md mx-auto" style={{ color: 'var(--text-secondary)' }}>
                    Private league standings · Live from Google Sheets
                </p>

                {/* Floating Caps Tags */}
                {caps && (caps.orange || caps.purple) && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="flex flex-wrap justify-center gap-3 mt-6"
                    >
                        {caps.orange && (
                            <div className="glass-card px-3 py-2 flex items-center gap-3" style={{ background: 'rgba(255,165,0,0.08)', borderColor: 'rgba(255,165,0,0.3)' }}>
                                <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-lg" style={{ background: 'linear-gradient(135deg, #FFA500, #FF4500)', fontSize: '1.2rem' }}>🧢</div>
                                <div className="text-left leading-tight">
                                    <div className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#FFA500' }}>Orange Cap</div>
                                    <div className="font-bold text-sm truncate max-w-[120px]">{caps.orange.player}</div>
                                    {caps.orange.stat && <div className="text-xs text-white/70">{caps.orange.stat} Runs</div>}
                                </div>
                            </div>
                        )}

                        {caps.purple && (
                            <div className="glass-card px-3 py-2 flex items-center gap-3" style={{ background: 'rgba(155,89,245,0.08)', borderColor: 'rgba(155,89,245,0.3)' }}>
                                <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-lg" style={{ background: 'linear-gradient(135deg, #9B59F5, #4B0082)', fontSize: '1.2rem' }}>🧢</div>
                                <div className="text-left leading-tight">
                                    <div className="text-[10px] font-bold uppercase tracking-widest" style={{ color: '#9B59F5' }}>Purple Cap</div>
                                    <div className="font-bold text-sm truncate max-w-[120px]">{caps.purple.player}</div>
                                    {caps.purple.stat && <div className="text-xs text-white/70">{caps.purple.stat} Wickets</div>}
                                </div>
                            </div>
                        )}
                    </motion.div>
                )}
            </motion.section>

            {/* Leaderboard */}
            <LeaderboardTable
                teams={leaderboardTeams}
                loading={lbLoading}
                error={lbError}
                onRetry={lbRefetch}
                onTeamClick={setSelectedTeam}
            />

            {/* Player Stats Modal */}
            {selectedTeam && (
                <PlayerStatsModal
                    team={selectedTeam}
                    players={teamPlayers}
                    loadingPlayers={masterLoading || ownershipLoading || dailyPointsLoading}
                    onClose={() => setSelectedTeam(null)}
                />
            )}
        </div>
    );
}
