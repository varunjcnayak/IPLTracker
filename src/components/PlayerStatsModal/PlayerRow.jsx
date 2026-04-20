import { motion } from 'framer-motion';

/** Infers a role class from a player's role string */
function getRoleClass(role = '') {
    const r = role.toLowerCase();
    if (r.includes('bat')) return 'role-bat';
    if (r.includes('bowl')) return 'role-bowl';
    if (r.includes('all') || r.includes('ar')) return 'role-ar';
    if (r.includes('wk') || r.includes('keeper')) return 'role-wk';
    return 'role-bat'; // default
}

/** Infers a role label */
function getRoleLabel(role = '') {
    const r = role.toLowerCase();
    if (r.includes('all') || r.includes('ar')) return 'AR';
    if (r.includes('wk') || r.includes('keeper')) return 'WK';
    if (r.includes('bowl')) return 'BOWL';
    return 'BAT';
}

export function PlayerRow({ player, index, captainName, viceCaptainName }) {
    const { playerName, totalPoints, startDate, endDate } = player;

    const isC = captainName && playerName?.toLowerCase() === captainName?.toLowerCase();
    const isVC = viceCaptainName && playerName?.toLowerCase() === viceCaptainName?.toLowerCase();

    // Try to read role from common column names
    const role = player['role'] || player['Role'] || player['player_type'] || '';
    const iplTeam = player['team'] || player['Team'] || player['iplTeam'] || player['IPL Team'] || '';

    return (
        <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, delay: index * 0.04 }}
            className="flex items-center gap-3 py-3 px-4 rounded-xl hover:bg-white/[0.03] transition-colors"
            style={{ borderBottom: '1px solid var(--border-dimmed)' }}
        >
            {/* Index */}
            <span className="text-xs w-5 text-center shrink-0" style={{ color: 'var(--text-muted)' }}>{index + 1}</span>

            {/* Player name + badges */}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                    <span
                        className="font-semibold text-sm sm:text-base truncate"
                        style={{ color: 'var(--text-primary)' }}
                    >
                        {playerName}
                    </span>
                    {isC && (
                        <span className="text-xs px-1.5 py-0.5 rounded font-bold" style={{ background: 'rgba(255,215,0,0.15)', color: 'var(--accent-gold)', border: '1px solid rgba(255,215,0,0.3)' }}>
                            👑 C
                        </span>
                    )}
                    {isVC && (
                        <span className="text-xs px-1.5 py-0.5 rounded font-bold" style={{ background: 'rgba(192,192,192,0.12)', color: 'var(--accent-silver)', border: '1px solid rgba(192,192,192,0.2)' }}>
                            ⭐ VC
                        </span>
                    )}
                </div>
                {iplTeam && (
                    <span className="text-xs mt-0.5 block" style={{ color: 'var(--text-muted)' }}>{iplTeam}</span>
                )}
                {(startDate || endDate) && (
                    <div className="text-[10px] mt-1 font-medium" style={{ color: 'var(--accent-silver)' }}>
                        {startDate && <span>Joined: {startDate} </span>}
                        {startDate && endDate && <span className="opacity-50 mx-1">|</span>}
                        {endDate && <span>Traded out: {endDate}</span>}
                    </div>
                )}
            </div>

            {/* Role pill */}
            {role && (
                <span className={`ipl-badge shrink-0 ${getRoleClass(role)}`}>
                    {getRoleLabel(role)}
                </span>
            )}

            {/* Points */}
            <div className="text-right shrink-0 min-w-[3.5rem]">
                <span
                    className="font-black text-base"
                    style={{
                        fontFamily: 'Rajdhani, sans-serif',
                        color: totalPoints >= 100 ? 'var(--accent-gold)' : totalPoints >= 50 ? 'var(--accent-cyan)' : 'var(--text-primary)',
                    }}
                >
                    {totalPoints.toFixed(1)}
                </span>
                <span className="text-[10px] ml-0.5" style={{ color: 'var(--text-muted)' }}>pts</span>
            </div>
        </motion.div>
    );
}
