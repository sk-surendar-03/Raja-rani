import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/SocketContext';

/**
 * Join Room Page - Player joins an existing room
 * Requires room code to join
 */
export default function JoinRoomPage() {
    const navigate = useNavigate();
    const { playerName, joinRoom, roomCode, error, clearError } = useGame();

    const [code, setCode] = useState('');
    const [isJoining, setIsJoining] = useState(false);

    // Redirect if no player name
    useEffect(() => {
        if (!playerName) {
            navigate('/');
        }
    }, [playerName, navigate]);

    // Navigate to lobby when joined
    useEffect(() => {
        if (roomCode) {
            navigate('/lobby');
        }
    }, [roomCode, navigate]);

    // Reset joining state on error
    useEffect(() => {
        if (error) {
            setIsJoining(false);
        }
    }, [error]);

    const handleCodeChange = (e) => {
        const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (value.length <= 6) {
            setCode(value);
            if (error) clearError();
        }
    };

    const handleJoin = () => {
        if (code.length !== 6) {
            return;
        }
        setIsJoining(true);
        clearError();
        joinRoom(code);
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && code.length === 6) {
            handleJoin();
        }
    };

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
                    <div className="text-5xl mb-4">🔑</div>
                    <h1 className="font-display text-3xl font-bold text-white">
                        Join Room
                    </h1>
                    <p className="text-dark-400 mt-2">Enter the room code to join</p>
                </div>

                {/* Player Name Display */}
                <div className="bg-dark-800/40 rounded-xl p-4 mb-6 flex items-center justify-between">
                    <span className="text-dark-400">Playing as:</span>
                    <span className="text-white font-medium">{playerName}</span>
                </div>

                {/* Room Code Input */}
                <div className="mb-6">
                    <label className="block text-dark-300 text-sm mb-3">Room Code</label>
                    <input
                        type="text"
                        value={code}
                        onChange={handleCodeChange}
                        onKeyPress={handleKeyPress}
                        placeholder="ABCDEF"
                        className="input-field text-center text-2xl font-mono tracking-[0.5em] uppercase"
                        maxLength={6}
                        autoFocus
                    />
                    <div className="flex justify-center gap-2 mt-4">
                        {[...Array(6)].map((_, i) => (
                            <div
                                key={i}
                                className={`w-8 h-1 rounded-full transition-all ${i < code.length ? 'bg-primary-500' : 'bg-dark-700'
                                    }`}
                            />
                        ))}
                    </div>
                </div>

                {/* Error Display */}
                {error && (
                    <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-4 mb-6 animate-slide-down">
                        <p className="text-red-400 text-sm text-center">{error}</p>
                    </div>
                )}

                {/* Join Button */}
                <button
                    onClick={handleJoin}
                    disabled={code.length !== 6 || isJoining}
                    className="w-full btn-primary flex items-center justify-center gap-2"
                >
                    {isJoining ? (
                        <>
                            <div className="spinner w-5 h-5 border-2"></div>
                            <span>Joining...</span>
                        </>
                    ) : (
                        <>
                            <span>🚀</span>
                            <span>Join Game</span>
                        </>
                    )}
                </button>

                {/* Help Text */}
                <div className="mt-8 pt-6 border-t border-dark-700/50">
                    <div className="text-center text-dark-400 text-sm">
                        <p>Ask the room host for the 6-character room code</p>
                        <p className="mt-2 text-dark-500">
                            Example: <span className="font-mono text-primary-400">ABC123</span>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
