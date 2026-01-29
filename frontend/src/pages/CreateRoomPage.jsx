import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/SocketContext';

/**
 * Create Room Page - Host creates a new game room
 * Allows setting max players and number of rounds
 */
export default function CreateRoomPage() {
    const navigate = useNavigate();
    const { playerName, createRoom, roomCode, error, clearError } = useGame();

    // Settings state
    const [maxPlayers, setMaxPlayers] = useState(4);
    const [totalRounds, setTotalRounds] = useState(3);
    const [isCreating, setIsCreating] = useState(false);

    // Redirect if no player name
    useEffect(() => {
        if (!playerName) {
            navigate('/');
        }
    }, [playerName, navigate]);

    // Navigate to lobby when room is created
    useEffect(() => {
        if (roomCode) {
            navigate('/lobby');
        }
    }, [roomCode, navigate]);

    const handleCreate = () => {
        setIsCreating(true);
        clearError();
        createRoom({ maxPlayers, totalRounds });
    };

    const playerOptions = [4, 5, 6, 7, 8];
    const roundOptions = [3, 5, 7, 10];

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
            {/* Back Button */}
            <button
                onClick={() => navigate('/')}
                className="fixed top-4 left-4 flex items-center gap-2 text-dark-400 hover:text-white transition-colors"
            >
                <span>←</span>
                <span>Back</span>
            </button>

            {/* Main Card */}
            <div className="glass-card max-w-md w-full p-8 animate-fade-in">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="text-5xl mb-4">🏠</div>
                    <h1 className="font-display text-3xl font-bold text-white">
                        Create Room
                    </h1>
                    <p className="text-dark-400 mt-2">Set up your game</p>
                </div>

                {/* Player Name Display */}
                <div className="bg-dark-800/40 rounded-xl p-4 mb-6 flex items-center justify-between">
                    <span className="text-dark-400">Playing as:</span>
                    <span className="text-white font-medium">{playerName}</span>
                </div>

                {/* Max Players */}
                <div className="mb-6">
                    <label className="block text-dark-300 text-sm mb-3">Maximum Players</label>
                    <div className="flex gap-2">
                        {playerOptions.map((num) => (
                            <button
                                key={num}
                                onClick={() => setMaxPlayers(num)}
                                className={`flex-1 py-3 rounded-xl font-medium transition-all ${maxPlayers === num
                                        ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                                        : 'bg-dark-800/50 text-dark-400 hover:bg-dark-700/50 hover:text-white'
                                    }`}
                            >
                                {num}
                            </button>
                        ))}
                    </div>
                    <p className="text-dark-500 text-xs mt-2 text-center">
                        Minimum 4 players required to start
                    </p>
                </div>

                {/* Number of Rounds */}
                <div className="mb-8">
                    <label className="block text-dark-300 text-sm mb-3">Number of Rounds</label>
                    <div className="flex gap-2">
                        {roundOptions.map((num) => (
                            <button
                                key={num}
                                onClick={() => setTotalRounds(num)}
                                className={`flex-1 py-3 rounded-xl font-medium transition-all ${totalRounds === num
                                        ? 'bg-secondary-500 text-white shadow-lg shadow-secondary-500/30'
                                        : 'bg-dark-800/50 text-dark-400 hover:bg-dark-700/50 hover:text-white'
                                    }`}
                            >
                                {num}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Error Display */}
                {error && (
                    <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-4 mb-6">
                        <p className="text-red-400 text-sm text-center">{error}</p>
                    </div>
                )}

                {/* Create Button */}
                <button
                    onClick={handleCreate}
                    disabled={isCreating}
                    className="w-full btn-primary flex items-center justify-center gap-2"
                >
                    {isCreating ? (
                        <>
                            <div className="spinner w-5 h-5 border-2"></div>
                            <span>Creating...</span>
                        </>
                    ) : (
                        <>
                            <span>✨</span>
                            <span>Create Room</span>
                        </>
                    )}
                </button>

                {/* Game Info */}
                <div className="mt-8 pt-6 border-t border-dark-700/50">
                    <div className="flex justify-between text-sm">
                        <span className="text-dark-400">Players:</span>
                        <span className="text-white">{maxPlayers}</span>
                    </div>
                    <div className="flex justify-between text-sm mt-2">
                        <span className="text-dark-400">Rounds:</span>
                        <span className="text-white">{totalRounds}</span>
                    </div>
                    <div className="flex justify-between text-sm mt-2">
                        <span className="text-dark-400">Total Possible Points:</span>
                        <span className="text-primary-400">{totalRounds * 1000}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
