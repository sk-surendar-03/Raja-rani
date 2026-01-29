import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/SocketContext';

/**
 * Lobby Page - Waiting room before game starts
 * Shows players and allows host to start game
 */
export default function LobbyPage() {
    const navigate = useNavigate();
    const {
        playerName,
        roomCode,
        players,
        isHost,
        startGame,
        leaveRoom,
        error,
        gamePhase,
        room
    } = useGame();

    const [copied, setCopied] = useState(false);
    const [isStarting, setIsStarting] = useState(false);

    // Redirect if not in a room
    useEffect(() => {
        if (!roomCode) {
            navigate('/');
        }
    }, [roomCode, navigate]);

    // Navigate to game when game starts
    useEffect(() => {
        if (gamePhase === 'ROLE_REVEAL' || gamePhase === 'RAJA_REVEAL') {
            navigate('/game');
        }
    }, [gamePhase, navigate]);

    const handleCopyCode = async () => {
        try {
            await navigator.clipboard.writeText(roomCode);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const handleStartGame = () => {
        if (players.length >= 4) {
            setIsStarting(true);
            startGame();
        }
    };

    const handleLeave = () => {
        leaveRoom();
        navigate('/');
    };

    const canStart = isHost && players.length >= 4;
    const needMorePlayers = 4 - players.length;

    return (
        <div className="min-h-screen flex flex-col p-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <button
                    onClick={handleLeave}
                    className="flex items-center gap-2 text-dark-400 hover:text-white transition-colors"
                >
                    <span>←</span>
                    <span>Leave</span>
                </button>

                <div className="text-center">
                    <h1 className="font-display text-xl font-bold text-white">Lobby</h1>
                </div>

                <div className="w-16"></div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col items-center justify-center max-w-lg mx-auto w-full">
                {/* Room Code Card */}
                <div className="glass-card w-full p-6 mb-6 animate-fade-in">
                    <div className="text-center">
                        <p className="text-dark-400 text-sm mb-2">Room Code</p>
                        <div className="flex items-center justify-center gap-3">
                            <span className="font-mono text-4xl font-bold text-primary-400 tracking-widest">
                                {roomCode}
                            </span>
                            <button
                                onClick={handleCopyCode}
                                className="p-2 rounded-lg bg-dark-800/50 hover:bg-dark-700/50 transition-colors"
                                title="Copy code"
                            >
                                {copied ? (
                                    <span className="text-green-400">✓</span>
                                ) : (
                                    <span className="text-dark-400">📋</span>
                                )}
                            </button>
                        </div>
                        {copied && (
                            <p className="text-green-400 text-sm mt-2 animate-fade-in">
                                Copied to clipboard!
                            </p>
                        )}
                        <p className="text-dark-500 text-xs mt-3">
                            Share this code with friends to join
                        </p>
                    </div>
                </div>

                {/* Game Settings */}
                {room && (
                    <div className="w-full bg-dark-800/30 rounded-xl p-4 mb-6 flex justify-around text-center">
                        <div>
                            <p className="text-dark-400 text-xs">Max Players</p>
                            <p className="text-white font-medium">{room.maxPlayers}</p>
                        </div>
                        <div className="w-px bg-dark-700"></div>
                        <div>
                            <p className="text-dark-400 text-xs">Rounds</p>
                            <p className="text-white font-medium">{room.totalRounds}</p>
                        </div>
                    </div>
                )}

                {/* Players List */}
                <div className="glass-card w-full p-6 mb-6 animate-slide-up">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-display text-lg font-semibold text-white">
                            Players
                        </h2>
                        <span className="text-dark-400 text-sm">
                            {players.length}/{room?.maxPlayers || 4}
                        </span>
                    </div>

                    <div className="space-y-3">
                        {players.map((player, index) => (
                            <div
                                key={player.id}
                                className={`player-card ${player.name === playerName ? 'active' : ''
                                    } animate-fade-in`}
                                style={{ animationDelay: `${index * 100}ms` }}
                            >
                                {/* Avatar */}
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold">
                                    {player.name.charAt(0).toUpperCase()}
                                </div>

                                {/* Name */}
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <span className="text-white font-medium">
                                            {player.name}
                                        </span>
                                        {player.isHost && (
                                            <span className="text-xs bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full">
                                                👑 Host
                                            </span>
                                        )}
                                        {player.name === playerName && (
                                            <span className="text-xs bg-primary-500/20 text-primary-400 px-2 py-0.5 rounded-full">
                                                You
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Status */}
                                <div className="flex items-center gap-1">
                                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                                    <span className="text-dark-400 text-xs">Ready</span>
                                </div>
                            </div>
                        ))}

                        {/* Empty Slots */}
                        {room && [...Array(Math.max(0, room.maxPlayers - players.length))].map((_, i) => (
                            <div
                                key={`empty-${i}`}
                                className="player-card opacity-40 border-dashed"
                            >
                                <div className="w-10 h-10 rounded-full bg-dark-700 flex items-center justify-center text-dark-500">
                                    ?
                                </div>
                                <span className="text-dark-500">Waiting for player...</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Error Display */}
                {error && (
                    <div className="w-full bg-red-500/20 border border-red-500/50 rounded-xl p-4 mb-6 animate-slide-down">
                        <p className="text-red-400 text-sm text-center">{error}</p>
                    </div>
                )}

                {/* Start Game Button */}
                {isHost ? (
                    <div className="w-full">
                        <button
                            onClick={handleStartGame}
                            disabled={!canStart || isStarting}
                            className="w-full btn-primary flex items-center justify-center gap-2"
                        >
                            {isStarting ? (
                                <>
                                    <div className="spinner w-5 h-5 border-2"></div>
                                    <span>Starting...</span>
                                </>
                            ) : canStart ? (
                                <>
                                    <span>🎮</span>
                                    <span>Start Game</span>
                                </>
                            ) : (
                                <span>Need {needMorePlayers} more player{needMorePlayers > 1 ? 's' : ''}</span>
                            )}
                        </button>

                        {!canStart && (
                            <p className="text-dark-400 text-sm text-center mt-3">
                                Minimum 4 players required to start
                            </p>
                        )}
                    </div>
                ) : (
                    <div className="w-full text-center">
                        <div className="flex items-center justify-center gap-2 text-dark-400">
                            <div className="spinner w-5 h-5 border-2"></div>
                            <span>Waiting for host to start...</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
