import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../context/SocketContext';

/**
 * Home Page - Entry point of the game
 * Collects player name and offers Create/Join options
 */
export default function HomePage() {
    const navigate = useNavigate();
    const { playerName, setPlayerName, isConnected, connectionError } = useGame();
    const [name, setName] = useState(playerName || '');
    const [error, setError] = useState('');

    // Update context when name changes
    useEffect(() => {
        if (playerName) {
            setName(playerName);
        }
    }, [playerName]);

    const handleNameChange = (e) => {
        const value = e.target.value;
        setName(value);
        if (value.trim()) {
            setError('');
        }
    };

    const handleCreate = () => {
        if (!name.trim()) {
            setError('Please enter your name');
            return;
        }
        if (name.trim().length < 2) {
            setError('Name must be at least 2 characters');
            return;
        }
        if (name.trim().length > 15) {
            setError('Name must be less than 15 characters');
            return;
        }
        setPlayerName(name.trim());
        navigate('/create');
    };

    const handleJoin = () => {
        if (!name.trim()) {
            setError('Please enter your name');
            return;
        }
        if (name.trim().length < 2) {
            setError('Name must be at least 2 characters');
            return;
        }
        if (name.trim().length > 15) {
            setError('Name must be less than 15 characters');
            return;
        }
        setPlayerName(name.trim());
        navigate('/join');
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4">
            {/* Main Card */}
            <div className="glass-card max-w-md w-full p-8 animate-fade-in">
                {/* Logo & Title */}
                <div className="text-center mb-8">
                    <div className="text-6xl mb-4 crown-bounce">👑</div>
                    <h1 className="font-display text-4xl font-bold bg-gradient-to-r from-amber-400 via-primary-400 to-secondary-400 bg-clip-text text-transparent glow-text">
                        Raja Rani
                    </h1>
                    <p className="text-dark-300 mt-2">The Classic Indian Strategy Game</p>
                </div>

                {/* Connection Status */}
                <div className="flex items-center justify-center gap-2 mb-6">
                    <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'} animate-pulse`}></div>
                    <span className="text-sm text-dark-400">
                        {isConnected ? 'Connected to server' : 'Connecting...'}
                    </span>
                </div>

                {/* Connection Error */}
                {connectionError && (
                    <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-4 mb-6">
                        <p className="text-red-400 text-sm text-center">{connectionError}</p>
                    </div>
                )}

                {/* Name Input */}
                <div className="mb-6">
                    <label className="block text-dark-300 text-sm mb-2">Enter Your Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={handleNameChange}
                        placeholder="Your display name"
                        className="input-field text-center text-lg"
                        maxLength={15}
                        autoFocus
                    />
                    {error && (
                        <p className="text-red-400 text-sm mt-2 text-center">{error}</p>
                    )}
                </div>

                {/* Action Buttons */}
                <div className="space-y-4">
                    <button
                        onClick={handleCreate}
                        disabled={!isConnected}
                        className="w-full btn-primary flex items-center justify-center gap-2"
                    >
                        <span>🏠</span>
                        <span>Create Room</span>
                    </button>

                    <button
                        onClick={handleJoin}
                        disabled={!isConnected}
                        className="w-full btn-outline flex items-center justify-center gap-2"
                    >
                        <span>🔑</span>
                        <span>Join Room</span>
                    </button>
                </div>

                {/* How to Play */}
                <div className="mt-8 pt-6 border-t border-dark-700/50">
                    <h3 className="text-center text-dark-400 text-sm font-medium mb-4">How to Play</h3>
                    <div className="grid grid-cols-2 gap-3 text-center text-sm">
                        <div className="bg-dark-800/30 rounded-lg p-3">
                            <div className="text-2xl mb-1">👑</div>
                            <div className="text-amber-400 font-medium">Raja</div>
                            <div className="text-dark-400 text-xs">1000 pts</div>
                        </div>
                        <div className="bg-dark-800/30 rounded-lg p-3">
                            <div className="text-2xl mb-1">🎩</div>
                            <div className="text-purple-400 font-medium">Mantri</div>
                            <div className="text-dark-400 text-xs">Guess Chor</div>
                        </div>
                        <div className="bg-dark-800/30 rounded-lg p-3">
                            <div className="text-2xl mb-1">🦹</div>
                            <div className="text-red-400 font-medium">Chor</div>
                            <div className="text-dark-400 text-xs">Hide!</div>
                        </div>
                        <div className="bg-dark-800/30 rounded-lg p-3">
                            <div className="text-2xl mb-1">🛡️</div>
                            <div className="text-blue-400 font-medium">Sipahi</div>
                            <div className="text-dark-400 text-xs">Catch Chor</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <p className="text-dark-500 text-sm mt-6">
                A real-time multiplayer game
            </p>
        </div>
    );
}
