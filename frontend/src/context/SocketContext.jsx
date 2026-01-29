import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

// Server URL

const SOCKET_URL = 'https://raja-rani-x4xu.onrender.com';


// Create context
const SocketContext = createContext(null);
const GameContext = createContext(null);

/**
 * Socket Provider - Manages socket connection and game state
 */
export function SocketProvider({ children }) {
    const [socket, setSocket] = useState(null);
    const [isConnected, setIsConnected] = useState(false);
    const [connectionError, setConnectionError] = useState(null);

    // Game state
    const [playerName, setPlayerName] = useState('');
    const [playerId, setPlayerId] = useState(null);
    const [roomCode, setRoomCode] = useState(null);
    const [room, setRoom] = useState(null);
    const [players, setPlayers] = useState([]);
    const [isHost, setIsHost] = useState(false);

    // Game phase state
    const [gamePhase, setGamePhase] = useState('LOBBY'); // LOBBY, ROLE_REVEAL, RAJA_REVEAL, MANTRI_REVEAL, GUESS, RESULT, GAME_OVER
    const [currentRound, setCurrentRound] = useState(0);
    const [totalRounds, setTotalRounds] = useState(3);
    const [myRole, setMyRole] = useState(null);
    const [roleInfo, setRoleInfo] = useState(null);

    // Revealed info
    const [rajaId, setRajaId] = useState(null);
    const [rajaName, setRajaName] = useState(null);
    const [mantriId, setMantriId] = useState(null);
    const [mantriName, setMantriName] = useState(null);
    const [guessablePlayers, setGuessablePlayers] = useState([]);

    // Result state
    const [roundResult, setRoundResult] = useState(null);
    const [gameOverData, setGameOverData] = useState(null);

    // Error state
    const [error, setError] = useState(null);

    // Initialize socket connection
    useEffect(() => {
        const newSocket = io(SOCKET_URL, {
            transports: ["websocket"],   // 👈 IMPORTANT
            withCredentials: true,
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
        });


        newSocket.on('connect', () => {
            console.log('Connected to server:', newSocket.id);
            setIsConnected(true);
            setPlayerId(newSocket.id);
            setConnectionError(null);
        });

        newSocket.on('disconnect', () => {
            console.log('Disconnected from server');
            setIsConnected(false);
        });

        newSocket.on('connect_error', (err) => {
            console.error('Connection error:', err);
            setConnectionError('Unable to connect to game server. Please make sure the server is running.');
            setIsConnected(false);
        });

        // Room events
        newSocket.on('room_created', ({ roomCode, room, player }) => {
            console.log('Room created:', roomCode);
            setRoomCode(roomCode);
            setRoom(room);
            setPlayers(room.players);
            setIsHost(true);
            setError(null);
        });

        newSocket.on('join_success', ({ roomCode, room, player }) => {
            console.log('Joined room:', roomCode);
            setRoomCode(roomCode);
            setRoom(room);
            setPlayers(room.players);
            setIsHost(player.isHost);
            setError(null);
        });

        newSocket.on('join_error', ({ message }) => {
            console.error('Join error:', message);
            setError(message);
        });

        newSocket.on('lobby_update', ({ players, roomCode }) => {
            console.log('Lobby update:', players);
            setPlayers(players);
        });

        newSocket.on('player_left', ({ players, message }) => {
            console.log('Player left:', message);
            setPlayers(players);
            // Check if we're now the host
            const me = players.find(p => p.id === newSocket.id);
            if (me) {
                setIsHost(me.isHost);
            }
        });

        // Game events
        newSocket.on('game_started', ({ currentRound, totalRounds, phase }) => {
            console.log('Game started!');
            setCurrentRound(currentRound);
            setTotalRounds(totalRounds);
            setGamePhase('ROLE_REVEAL');
            setRoundResult(null);
        });

        newSocket.on('your_role', ({ role, roleInfo }) => {
            console.log('Your role:', role);
            setMyRole(role);
            setRoleInfo(roleInfo);
        });

        newSocket.on('reveal_raja', ({ rajaId, rajaName, phase }) => {
            console.log('Raja revealed:', rajaName);
            setRajaId(rajaId);
            setRajaName(rajaName);
            setGamePhase('RAJA_REVEAL');
        });

        newSocket.on('reveal_mantri', ({ mantriId, mantriName, phase }) => {
            console.log('Mantri revealed:', mantriName);
            setMantriId(mantriId);
            setMantriName(mantriName);
            setGamePhase('MANTRI_REVEAL');
        });

        newSocket.on('guess_phase', ({ mantriId, guessablePlayers, phase, timeLimit }) => {
            console.log('Guess phase started');
            setGuessablePlayers(guessablePlayers);
            setGamePhase('GUESS');
        });

        newSocket.on('round_result', (result) => {
            console.log('Round result:', result);
            setRoundResult(result);
            setGamePhase('RESULT');
            // Update player scores
            setPlayers(result.roleReveal.map(p => ({
                id: p.id,
                name: p.name,
                score: p.totalScore,
                isHost: players.find(pl => pl.id === p.id)?.isHost || false
            })));
        });

        newSocket.on('new_round', ({ currentRound, totalRounds, phase }) => {
            console.log('New round:', currentRound);
            setCurrentRound(currentRound);
            setGamePhase('ROLE_REVEAL');
            setRoundResult(null);
            setRajaId(null);
            setRajaName(null);
            setMantriId(null);
            setMantriName(null);
            setGuessablePlayers([]);
        });

        newSocket.on('game_over', (data) => {
            console.log('Game over!', data);
            setGameOverData(data);
            setGamePhase('GAME_OVER');
        });

        newSocket.on('game_reset', ({ room, message }) => {
            console.log('Game reset:', message);
            setRoom(room);
            setPlayers(room.players);
            setGamePhase('LOBBY');
            setCurrentRound(0);
            setMyRole(null);
            setRoleInfo(null);
            setRajaId(null);
            setRajaName(null);
            setMantriId(null);
            setMantriName(null);
            setGuessablePlayers([]);
            setRoundResult(null);
            setGameOverData(null);
        });

        newSocket.on('game_ended', ({ reason, message }) => {
            console.log('Game ended:', message);
            setError(message);
            setGamePhase('LOBBY');
        });

        newSocket.on('error', ({ message }) => {
            console.error('Server error:', message);
            setError(message);
        });

        setSocket(newSocket);

        // Cleanup on unmount
        return () => {
            newSocket.disconnect();
        };
    }, []);

    // Socket actions
    const createRoom = (settings) => {
        if (socket && playerName) {
            socket.emit('create_room', {
                playerName,
                maxPlayers: settings.maxPlayers || 4,
                totalRounds: settings.totalRounds || 3
            });
        }
    };

    const joinRoom = (code) => {
        if (socket && playerName && code) {
            socket.emit('join_room', {
                roomCode: code.toUpperCase(),
                playerName
            });
        }
    };

    const startGame = () => {
        if (socket && roomCode && isHost) {
            socket.emit('start_game', { roomCode });
        }
    };

    const submitGuess = (guessedPlayerId) => {
        if (socket && roomCode) {
            socket.emit('submit_guess', { roomCode, guessedPlayerId });
        }
    };

    const nextRound = () => {
        if (socket && roomCode && isHost) {
            socket.emit('next_round', { roomCode });
        }
    };

    const playAgain = () => {
        if (socket && roomCode && isHost) {
            socket.emit('play_again', { roomCode });
        }
    };

    const leaveRoom = () => {
        // Reset all state
        setRoomCode(null);
        setRoom(null);
        setPlayers([]);
        setIsHost(false);
        setGamePhase('LOBBY');
        setCurrentRound(0);
        setMyRole(null);
        setRoleInfo(null);
        setRajaId(null);
        setRajaName(null);
        setMantriId(null);
        setMantriName(null);
        setGuessablePlayers([]);
        setRoundResult(null);
        setGameOverData(null);
        setError(null);

        // Reconnect to get a new socket
        if (socket) {
            socket.disconnect();
            socket.connect();
        }
    };

    const clearError = () => setError(null);

    // Game state value
    const gameState = {
        playerName,
        setPlayerName,
        playerId,
        roomCode,
        room,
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
        roundResult,
        gameOverData,
        error,
        clearError,
        isConnected,
        connectionError,
        // Actions
        createRoom,
        joinRoom,
        startGame,
        submitGuess,
        nextRound,
        playAgain,
        leaveRoom
    };

    return (
        <SocketContext.Provider value={socket}>
            <GameContext.Provider value={gameState}>
                {children}
            </GameContext.Provider>
        </SocketContext.Provider>
    );
}

// Custom hooks
export function useSocket() {
    return useContext(SocketContext);
}

export function useGame() {
    return useContext(GameContext);
}
