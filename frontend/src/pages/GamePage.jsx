import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/SocketContext';

/**
 * Game Page - Main game interface with all phases
 * Handles role reveal, Raja/Mantri reveal, and guess phase
 */
export default function GamePage() {
    const navigate = useNavigate();
    const {
        playerName,
        playerId,
        roomCode,
        players,
        isHost,
        gamePhase,
        currentRound,
        totalRounds,
        myRole,
        roleInfo,
        rajaId,
        rajaName,
        mantriId,
        mantriName,
        guessablePlayers,
        submitGuess,
        leaveRoom
    } = useGame();

    const [selectedPlayer, setSelectedPlayer] = useState(null);
    const [isGuessing, setIsGuessing] = useState(false);
    const [showRole, setShowRole] = useState(false);
    const [timeLeft, setTimeLeft] = useState(30);

    // Redirect if not in a room
    useEffect(() => {
        if (!roomCode) {
            navigate('/');
        }
    }, [roomCode, navigate]);

    // Navigate to result when phase changes
    useEffect(() => {
        if (gamePhase === 'RESULT') {
            navigate('/result');
        }
    }, [gamePhase, navigate]);

    // Show role animation
    useEffect(() => {
        if (myRole) {
            const timer = setTimeout(() => setShowRole(true), 500);
            return () => clearTimeout(timer);
        }
    }, [myRole]);

    // Timer for guess phase
    useEffect(() => {
        if (gamePhase === 'GUESS') {
            setTimeLeft(30);
            const timer = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        clearInterval(timer);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [gamePhase]);

    const handleSelectPlayer = (player) => {
        if (myRole === 'MANTRI' && gamePhase === 'GUESS') {
            setSelectedPlayer(player.id === selectedPlayer ? null : player.id);
        }
    };

    const handleSubmitGuess = () => {
        if (selectedPlayer && myRole === 'MANTRI') {
            setIsGuessing(true);
            submitGuess(selectedPlayer);
        }
    };

    const handleLeave = () => {
        leaveRoom();
        navigate('/');
    };

    const isMantri = myRole === 'MANTRI';
    const isRaja = myRole === 'RAJA';

    // Get role card class
    const getRoleCardClass = (role) => {
        switch (role) {
            case 'RAJA': return 'role-card-raja';
            case 'MANTRI': return 'role-card-mantri';
            case 'CHOR': return 'role-card-chor';
            case 'SIPAHI': return 'role-card-sipahi';
            default: return '';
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

    return (
        <div className="min-h-screen flex flex-col p-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <button
                    onClick={handleLeave}
                    className="flex items-center gap-2 text-dark-400 hover:text-white transition-colors"
                >
                    <span>←</span>
                    <span>Leave</span>
                </button>

                <div className="text-center">
                    <span className="text-primary-400 font-medium">
                        Round {currentRound}/{totalRounds}
                    </span>
                </div>

                <div className="text-dark-400 text-sm font-mono">
                    {roomCode}
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col items-center justify-center max-w-lg mx-auto w-full">

                {/* Phase: Role Reveal */}
                {gamePhase === 'ROLE_REVEAL' && (
                    <div className="text-center animate-fade-in">
                        <h2 className="font-display text-2xl font-bold text-white mb-6">
                            Your Secret Role
                        </h2>

                        {showRole && myRole && (
                            <div
                                className={`role-card ${getRoleCardClass(myRole)} w-64 h-80 mx-auto animate-scale-up`}
                            >
                                <div className="text-8xl mb-4">{getRoleEmoji(myRole)}</div>
                                <h3 className="text-3xl font-bold text-white mb-2">
                                    {roleInfo?.name}
                                </h3>
                                <p className="text-white/80 text-sm">
                                    {roleInfo?.description}
                                </p>
                                {isRaja && (
                                    <div className="mt-4 text-white/90 text-xl font-bold">
                                        +1000 pts guaranteed!
                                    </div>
                                )}
                            </div>
                        )}

                        <p className="text-dark-400 mt-6">
                            Don't reveal your role to others!
                        </p>
                        <p className="text-dark-500 text-sm mt-2">
                            Waiting for Raja reveal...
                        </p>
                    </div>
                )}

                {/* Phase: Raja Reveal */}
                {gamePhase === 'RAJA_REVEAL' && (
                    <div className="text-center animate-fade-in">
                        <h2 className="font-display text-2xl font-bold text-white mb-6">
                            The Raja is Revealed!
                        </h2>

                        <div className="role-card role-card-raja w-64 h-80 mx-auto animate-scale-up">
                            <div className="text-8xl mb-4 crown-bounce">👑</div>
                            <h3 className="text-3xl font-bold text-white mb-2">Raja</h3>
                            <p className="text-white/90 text-xl font-medium">{rajaName}</p>
                            <div className="mt-4 text-white/80 text-sm">
                                The King earns 1000 points!
                            </div>
                        </div>

                        {playerId === rajaId && (
                            <p className="text-amber-400 mt-6 animate-pulse">
                                👑 That's you! You're the Raja!
                            </p>
                        )}

                        <p className="text-dark-500 text-sm mt-4">
                            Waiting for Mantri reveal...
                        </p>
                    </div>
                )}

                {/* Phase: Mantri Reveal */}
                {gamePhase === 'MANTRI_REVEAL' && (
                    <div className="text-center animate-fade-in">
                        <h2 className="font-display text-2xl font-bold text-white mb-6">
                            The Mantri is Revealed!
                        </h2>

                        <div className="role-card role-card-mantri w-64 h-80 mx-auto animate-scale-up">
                            <div className="text-8xl mb-4">🎩</div>
                            <h3 className="text-3xl font-bold text-white mb-2">Mantri</h3>
                            <p className="text-white/90 text-xl font-medium">{mantriName}</p>
                            <div className="mt-4 text-white/80 text-sm">
                                The Minister must find the Chor!
                            </div>
                        </div>

                        {playerId === mantriId && (
                            <p className="text-purple-400 mt-6 animate-pulse">
                                🎩 That's you! Get ready to guess!
                            </p>
                        )}

                        <p className="text-dark-500 text-sm mt-4">
                            Starting guess phase...
                        </p>
                    </div>
                )}

                {/* Phase: Guess */}
                {gamePhase === 'GUESS' && (
                    <div className="w-full animate-fade-in">
                        <div className="text-center mb-6">
                            <h2 className="font-display text-2xl font-bold text-white mb-2">
                                {isMantri ? 'Find the Chor!' : 'Mantri is Guessing'}
                            </h2>
                            <p className="text-dark-400">
                                {isMantri
                                    ? 'Select who you think is the Chor'
                                    : mantriName + ' is trying to find the Chor'}
                            </p>

                            {/* Timer */}
                            <div className="mt-4 flex items-center justify-center gap-2">
                                <svg className="w-12 h-12" viewBox="0 0 100 100">
                                    <circle
                                        cx="50"
                                        cy="50"
                                        r="45"
                                        fill="none"
                                        stroke="#1e293b"
                                        strokeWidth="8"
                                    />
                                    <circle
                                        cx="50"
                                        cy="50"
                                        r="45"
                                        fill="none"
                                        stroke={timeLeft > 10 ? '#6366f1' : '#ef4444'}
                                        strokeWidth="8"
                                        strokeDasharray="283"
                                        strokeDashoffset={283 - (283 * timeLeft) / 30}
                                        className="timer-circle"
                                    />
                                </svg>
                                <span className={`text-2xl font-bold ${timeLeft > 10 ? 'text-white' : 'text-red-400'}`}>
                                    {timeLeft}s
                                </span>
                            </div>
                        </div>

                        {/* Info Cards */}
                        <div className="flex gap-4 mb-6 justify-center">
                            <div className="bg-amber-500/20 border border-amber-500/30 rounded-xl px-4 py-2 flex items-center gap-2">
                                <span>👑</span>
                                <span className="text-amber-400 text-sm">{rajaName}</span>
                            </div>
                            <div className="bg-purple-500/20 border border-purple-500/30 rounded-xl px-4 py-2 flex items-center gap-2">
                                <span>🎩</span>
                                <span className="text-purple-400 text-sm">{mantriName}</span>
                            </div>
                        </div>

                        {/* Guessable Players */}
                        <div className="bg-dark-800/30 rounded-2xl p-4 mb-6">
                            <p className="text-dark-400 text-sm mb-4 text-center">
                                {isMantri ? 'Who is the Chor?' : 'Remaining suspects:'}
                            </p>
                            <div className="grid grid-cols-2 gap-3">
                                {guessablePlayers.map((player) => (
                                    <button
                                        key={player.id}
                                        onClick={() => handleSelectPlayer(player)}
                                        disabled={!isMantri}
                                        className={`player-card cursor-pointer ${selectedPlayer === player.id ? 'selected' : ''
                                            } ${!isMantri ? 'cursor-not-allowed opacity-60' : ''}`}
                                    >
                                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-dark-600 to-dark-700 flex items-center justify-center text-2xl">
                                            {myRole === 'CHOR' && player.id === playerId ? '🦹' : '❓'}
                                        </div>
                                        <div className="flex-1 text-left">
                                            <p className="text-white font-medium">{player.name}</p>
                                            <p className="text-dark-400 text-xs">
                                                {player.id === playerId ? '(You)' : 'Suspect'}
                                            </p>
                                        </div>
                                        {selectedPlayer === player.id && (
                                            <div className="text-secondary-400">✓</div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Your Role Reminder */}
                        <div className="bg-dark-800/30 rounded-xl p-3 mb-6 flex items-center justify-center gap-3">
                            <span className="text-2xl">{getRoleEmoji(myRole)}</span>
                            <span className="text-dark-400">Your role:</span>
                            <span className={`font-medium ${myRole === 'RAJA' ? 'text-amber-400' :
                                    myRole === 'MANTRI' ? 'text-purple-400' :
                                        myRole === 'CHOR' ? 'text-red-400' : 'text-blue-400'
                                }`}>
                                {roleInfo?.name}
                            </span>
                        </div>

                        {/* Submit Guess Button */}
                        {isMantri && (
                            <button
                                onClick={handleSubmitGuess}
                                disabled={!selectedPlayer || isGuessing}
                                className="w-full btn-secondary flex items-center justify-center gap-2"
                            >
                                {isGuessing ? (
                                    <>
                                        <div className="spinner w-5 h-5 border-2"></div>
                                        <span>Submitting...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>🎯</span>
                                        <span>Confirm Guess</span>
                                    </>
                                )}
                            </button>
                        )}

                        {!isMantri && (
                            <div className="text-center text-dark-400">
                                <div className="flex items-center justify-center gap-2">
                                    <div className="spinner w-5 h-5 border-2"></div>
                                    <span>Waiting for Mantri's guess...</span>
                                </div>
                                {myRole === 'CHOR' && (
                                    <p className="text-red-400 text-sm mt-2 animate-pulse">
                                        🦹 Don't get caught!
                                    </p>
                                )}
                                {myRole === 'SIPAHI' && (
                                    <p className="text-blue-400 text-sm mt-2">
                                        🛡️ Hope Mantri catches the Chor!
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
