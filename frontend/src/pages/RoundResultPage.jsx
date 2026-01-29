import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/SocketContext';

/**
 * Round Result Page - Shows the outcome of the round
 * Reveals all roles and points earned
 */
export default function RoundResultPage() {
    const navigate = useNavigate();
    const {
        roomCode,
        isHost,
        currentRound,
        totalRounds,
        roundResult,
        nextRound,
        gamePhase
    } = useGame();

    // Redirect if not in a room
    useEffect(() => {
        if (!roomCode) {
            navigate('/');
        }
    }, [roomCode, navigate]);

    // Navigate to game over if it's the last round
    useEffect(() => {
        if (gamePhase === 'GAME_OVER') {
            navigate('/gameover');
        }
    }, [gamePhase, navigate]);

    // Navigate to game when new round starts
    useEffect(() => {
        if (gamePhase === 'ROLE_REVEAL') {
            navigate('/game');
        }
    }, [gamePhase, navigate]);

    const handleNextRound = () => {
        nextRound();
    };

    const isLastRound = currentRound >= totalRounds;

    // Get role card class
    const getRoleCardClass = (role) => {
        switch (role) {
            case 'RAJA': return 'bg-gradient-to-br from-amber-500 to-amber-600';
            case 'MANTRI': return 'bg-gradient-to-br from-purple-500 to-purple-600';
            case 'CHOR': return 'bg-gradient-to-br from-red-500 to-red-600';
            case 'SIPAHI': return 'bg-gradient-to-br from-blue-500 to-blue-600';
            default: return 'bg-dark-700';
        }
    };

    // Get role emoji
    const getRoleEmoji = (role) => {
        switch (role) {
            case 'RAJA': return '👑';
            case 'MANTRI': return '🎩';
            case 'CHOR': return '🦹';
            case 'SIPAHI': return '🛡️';
            default: return '❓';
        }
    };

    if (!roundResult) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col p-4">
            {/* Header */}
            <div className="text-center mb-6">
                <span className="text-dark-400 text-sm">
                    Round {currentRound}/{totalRounds}
                </span>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col items-center justify-center max-w-lg mx-auto w-full">

                {/* Result Banner */}
                <div className={`w-full rounded-2xl p-6 mb-6 text-center animate-scale-up ${roundResult.isCorrectGuess
                        ? 'bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30'
                        : 'bg-gradient-to-br from-red-500/20 to-orange-500/20 border border-red-500/30'
                    }`}>
                    <div className="text-6xl mb-4">
                        {roundResult.isCorrectGuess ? '✅' : '❌'}
                    </div>
                    <h2 className={`font-display text-2xl font-bold mb-2 ${roundResult.isCorrectGuess ? 'text-green-400' : 'text-red-400'
                        }`}>
                        {roundResult.isCorrectGuess ? 'Chor Caught!' : 'Chor Escaped!'}
                    </h2>
                    <p className="text-dark-300">
                        Mantri guessed <span className="font-medium text-white">{roundResult.guessedName}</span>
                        {!roundResult.isCorrectGuess && (
                            <>
                                <br />
                                <span className="text-dark-400">But the real Chor was </span>
                                <span className="font-medium text-red-400">{roundResult.chorName}</span>
                            </>
                        )}
                    </p>
                </div>

                {/* All Roles Revealed */}
                <div className="glass-card w-full p-6 mb-6 animate-slide-up">
                    <h3 className="font-display text-lg font-semibold text-white text-center mb-4">
                        Role Reveal
                    </h3>

                    <div className="grid grid-cols-2 gap-3">
                        {roundResult.roleReveal.map((player, index) => (
                            <div
                                key={player.id}
                                className={`rounded-xl p-4 text-center animate-fade-in ${getRoleCardClass(player.role)}`}
                                style={{ animationDelay: `${index * 150}ms` }}
                            >
                                <div className="text-3xl mb-2">{getRoleEmoji(player.role)}</div>
                                <p className="text-white font-medium truncate">{player.name}</p>
                                <p className="text-white/80 text-sm">{player.roleInfo?.name}</p>
                                <div className={`mt-2 text-sm font-bold ${player.pointsEarned > 0 ? 'text-white' : 'text-white/50'
                                    }`}>
                                    +{player.pointsEarned} pts
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Scoreboard */}
                <div className="glass-card w-full p-6 mb-6 animate-slide-up" style={{ animationDelay: '300ms' }}>
                    <h3 className="font-display text-lg font-semibold text-white text-center mb-4">
                        Scoreboard
                    </h3>

                    <div className="space-y-2">
                        {[...roundResult.roleReveal]
                            .sort((a, b) => b.totalScore - a.totalScore)
                            .map((player, index) => (
                                <div
                                    key={player.id}
                                    className="flex items-center justify-between bg-dark-800/40 rounded-xl p-3"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${index === 0 ? 'bg-amber-500 text-amber-900' :
                                                index === 1 ? 'bg-gray-400 text-gray-900' :
                                                    index === 2 ? 'bg-amber-700 text-amber-200' :
                                                        'bg-dark-600 text-dark-300'
                                            }`}>
                                            {index + 1}
                                        </span>
                                        <span className="text-white font-medium">{player.name}</span>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-primary-400 font-bold">{player.totalScore}</span>
                                        <span className="text-dark-500 text-sm ml-1">pts</span>
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>

                {/* Next Round / View Results Button */}
                {isHost ? (
                    <button
                        onClick={handleNextRound}
                        className="w-full btn-primary flex items-center justify-center gap-2"
                    >
                        {isLastRound ? (
                            <>
                                <span>🏆</span>
                                <span>View Final Results</span>
                            </>
                        ) : (
                            <>
                                <span>▶</span>
                                <span>Next Round</span>
                            </>
                        )}
                    </button>
                ) : (
                    <div className="text-center text-dark-400">
                        <div className="flex items-center justify-center gap-2">
                            <div className="spinner w-5 h-5 border-2"></div>
                            <span>Waiting for host to continue...</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
