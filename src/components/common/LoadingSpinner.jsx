import { motion } from 'framer-motion';

export function LoadingSpinner({ message = 'Loading live data…' }) {
    return (
        <div className="flex flex-col items-center justify-center gap-5 py-24">
            <div className="relative w-14 h-14">
                {/* Outer ring */}
                <motion.div
                    className="absolute inset-0 rounded-full border-2 border-transparent"
                    style={{ borderTopColor: 'var(--accent-cyan)' }}
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                />
                {/* Inner ring */}
                <motion.div
                    className="absolute inset-2 rounded-full border-2 border-transparent"
                    style={{ borderTopColor: 'var(--accent-gold)' }}
                    animate={{ rotate: -360 }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                />
                {/* Centre dot */}
                <motion.div
                    className="absolute inset-5 rounded-full"
                    style={{ background: 'var(--accent-cyan)' }}
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{ repeat: Infinity, duration: 1.2 }}
                />
            </div>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{message}</p>
        </div>
    );
}
