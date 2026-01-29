import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/SocketContext';

/**
 * Game Over Page - Final results and winner announcement
 * Allows playing again
 */
export default function GameOverPage() {
    const navigate = useNavigate();
    const {
        roomCode,
        isHost,
        totalRounds,
        gameOverData,
        playAgain,
        leaveRoom,
        gamePhase
    } = useGame();

    const [showConfetti, setShowConfetti] = useState(false);

    // Redirect if not in a room
    useEffect(() => {
        if (!roomCode) {
            navigate('/');
        }
    }, [roomCode, navigate]);

    // Navigate to lobby when game is reset
    useEffect(() => {
        if (gamePhase === 'LOBBY') {
            navigate('/lobby');
        }
    }, [gamePhase, navigate]);

    // Show confetti animation
    useEffect(() => {
        if (gameOverData) {
            setTimeout(() => setShowConfetti(true), 500);
        }
    }, [gameOverData]);

    const handlePlayAgain = () => {
        playAgain();
    };

    const handleLeave = () => {
        leaveRoom();
        navigate('/');
    };

    if (!gameOverData) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="spinner"></div>
            </div>
        );
    }

    const winner = gameOverData.winners[0];
    const isTie = gameOverData.winners.length > 1;

    return (
        <div className="min-h-screen flex flex-col p-4 relative overflow-hidden">
            {/* Confetti Effect */}
            {showConfetti && (
                <div className="fixed inset-0 pointer-events-none">
                    {[...Array(50)].map((_, i) => (
                        <div
                            key={i}
                            className="absolute animate-fall"
                            style={{
                                left: `${Math.random() * 100}%`,
                                animationDelay: `${Math.random() * 3}s`,
                                animationDuration: `${3 + Math.random() * 2}s`,
                            }}
                        >
                            <div
                                className="w-3 h-3 rounded-sm"
                                style={{
                                    backgroundColor: ['#fbbf24', '#a855f7', '#ef4444', '#3b82f6', '#22c55e'][Math.floor(Math.random() * 5)],
                                    transform: `rotate(${Math.random() * 360}deg)`,
                                }}
                            />
                        </div>
                    ))}
                </div>
            )}

            {/* Main Content */}
            <div className="flex-1 flex flex-col items-center justify-center max-w-lg mx-auto w-full">

                {/* Game Over Title */}
                <div className="text-center mb-8 animate-fade-in">
                    <div className="text-6xl mb-4">🏆</div>
                    <h1 className="font-display text-4xl font-bold bg-gradient-to-r from-amber-400 via-primary-400 to-secondary-400 bg-clip-text text-transparent">
                        Game Over!
                    </h1>
                    <p className="text-dark-400 mt-2">
                        After {totalRounds} rounds
                    </p>
                </div>

                {/* Winner Card */}
                <div className="glass-card w-full p-8 mb-6 text-center animate-scale-up">
                    <div className="text-7xl mb-4 crown-bounce">👑</div>
                    <h2 className="font-display text-2xl font-bold text-white mb-2">
                        {isTie ? 'It\'s a Tie!' : 'Winner'}
                    </h2>

                    {isTie ? (
                        <div className="space-y-2">
                            {gameOverData.winners.map((w, i) => (
                                <div key={i} className="flex items-center justify-center gap-2">
                                    <span className="text-amber-400 font-bold text-xl">{w.name}</span>
                                    <span className="text-dark-400">-</span>
                                    <span className="text-primary-400 font-bold">{w.score} pts</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <>
                            <p className="text-amber-400 font-bold text-3xl mb-1">
                                {winner.name}
                            </p>
                            <p className="text-dark-300">
                                with <span className="text-primary-400 font-bold text-xl">{winner.score}</span> points
                            </p>
                        </>
                    )}
                </div>

                {/* Final Leaderboard */}
                <div className="glass-card w-full p-6 mb-6 animate-slide-up">
                    <h3 className="font-display text-lg font-semibold text-white text-center mb-4">
                        Final Standings
                    </h3>

                    <div className="space-y-2">
                        {gameOverData.leaderboard.map((player, index) => (
                            <div
                                key={index}
                                className={`flex items-center justify-between rounded-xl p-4 transition-all ${index === 0
                                        ? 'bg-gradient-to-r from-amber-500/20 to-amber-600/20 border border-amber-500/30'
                                        : index === 1
                                            ? 'bg-gradient-to-r from-gray-400/20 to-gray-500/20 border border-gray-400/30'
                                            : index === 2
                                                ? 'bg-gradient-to-r from-amber-700/20 to-amber-800/20 border border-amber-700/30'
                                                : 'bg-dark-800/40'
                                    }`}
                            >
                                <div className="flex items-center gap-4">
                                    {/* Rank Badge */}
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${index === 0 ? 'bg-amber-500 text-amber-900 text-lg' :
                                            index === 1 ? 'bg-gray-400 text-gray-900' :
                                                index === 2 ? 'bg-amber-700 text-amber-200' :
                                                    'bg-dark-600 text-dark-300'
                                        }`}>
                                        {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : player.rank}
                                    </div>

                                    {/* Player Name */}
                                    <div>
                                        <span className="text-white font-medium">{player.name}</span>
                                        {player.isHost && (
                                            <span className="ml-2 text-xs bg-primary-500/20 text-primary-400 px-2 py-0.5 rounded-full">
                                                Host
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Score */}
                                <div className="text-right">
                                    <span className={`font-bold text-lg ${index === 0 ? 'text-amber-400' : 'text-primary-400'
                                        }`}>
                                        {player.score}
                                    </span>
                                    <span className="text-dark-500 text-sm ml-1">pts</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="w-full space-y-3">
                    {isHost && (
                        <button
                            onClick={handlePlayAgain}
                            className="w-full btn-primary flex items-center justify-center gap-2"
                        >
                            <span>🔄</span>
                            <span>Play Again</span>
                        </button>
                    )}

                    <button
                        onClick={handleLeave}
                        className="w-full btn-outline flex items-center justify-center gap-2"
                    >
                        <span>🏠</span>
                        <span>Leave Game</span>
                    </button>

                    {!isHost && (
                        <p className="text-center text-dark-400 text-sm">
                            Waiting for host to start a new game...
                        </p>
                    )}
                </div>
            </div>

            {/* CSS for confetti animation */}
            <style>{`
        @keyframes fall {
          0% {
            transform: translateY(-100vh) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
        .animate-fall {
          animation: fall linear forwards;
        }
      `}</style>
        </div>
    );
}
