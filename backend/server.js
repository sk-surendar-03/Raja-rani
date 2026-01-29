/**
 * Raja Rani Multiplayer Game - Backend Server
 * Uses Express + Socket.IO for real-time communication
 */

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const roomManager = require('./roomManager');
const gameLogic = require('./gameLogic');

// Create Express app and HTTP server
const app = express();
const server = http.createServer(app);

// Configure Socket.IO with CORS
const io = new Server(server, {
    cors: {
        origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
        methods: ['GET', 'POST']
    }
});

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/', (req, res) => {
    res.json({
        status: 'ok',
        message: 'Raja Rani Game Server is running!',
        timestamp: new Date().toISOString()
    });
});

// Socket.IO connection handler
io.on('connection', (socket) => {
    console.log(`Player connected: ${socket.id}`);

    /**
     * CREATE ROOM - Host creates a new game room
     */
    socket.on('create_room', ({ playerName, maxPlayers, totalRounds }) => {
        console.log(`Creating room for ${playerName}`);

        const room = roomManager.createRoom(socket.id, playerName, {
            maxPlayers: maxPlayers || 4,
            totalRounds: totalRounds || 3
        });

        // Join socket room
        socket.join(room.code);

        // Send room info back to host
        socket.emit('room_created', {
            roomCode: room.code,
            room: sanitizeRoom(room),
            player: room.players[0]
        });

        console.log(`Room ${room.code} created`);
    });

    /**
     * JOIN ROOM - Player joins an existing room
     */
    socket.on('join_room', ({ roomCode, playerName }) => {
        console.log(`${playerName} trying to join room ${roomCode}`);

        const result = roomManager.joinRoom(roomCode.toUpperCase(), socket.id, playerName);

        if (result.error) {
            socket.emit('join_error', { message: result.error });
            return;
        }

        // Join socket room
        socket.join(roomCode);

        // Get the player that just joined
        const player = result.players.find(p => p.id === socket.id);

        // Send success to the joining player
        socket.emit('join_success', {
            roomCode: roomCode.toUpperCase(),
            room: sanitizeRoom(result),
            player: player
        });

        // Notify all players in the room
        io.to(roomCode).emit('lobby_update', {
            players: sanitizePlayers(result.players),
            roomCode: roomCode.toUpperCase()
        });

        console.log(`${playerName} joined room ${roomCode}`);
    });

    /**
     * START GAME - Host starts the game
     */
    socket.on('start_game', ({ roomCode }) => {
        const room = roomManager.getRoom(roomCode);

        if (!room) {
            socket.emit('error', { message: 'Room not found' });
            return;
        }

        if (room.hostId !== socket.id) {
            socket.emit('error', { message: 'Only host can start the game' });
            return;
        }

        if (room.players.length < 4) {
            socket.emit('error', { message: 'Need at least 4 players to start' });
            return;
        }

        // Start the game
        room.status = 'PLAYING';
        room.currentRound = 1;
        room.phase = 'ROLE_REVEAL';

        // Assign roles
        room.currentRoles = gameLogic.assignRoles(room.players);

        // Update players with their roles
        room.players.forEach(player => {
            player.role = room.currentRoles[player.id];
        });

        console.log(`Game started in room ${roomCode}, Round 1`);

        // Notify all players that game is starting
        io.to(roomCode).emit('game_started', {
            currentRound: room.currentRound,
            totalRounds: room.totalRounds,
            phase: room.phase
        });

        // Send each player their own role privately
        room.players.forEach(player => {
            io.to(player.id).emit('your_role', {
                role: player.role,
                roleInfo: gameLogic.getRoleInfo(player.role)
            });
        });

        // After 3 seconds, reveal Raja
        setTimeout(() => {
            revealRaja(roomCode);
        }, 3000);
    });

    /**
     * SUBMIT GUESS - Mantri guesses who is Chor
     */
    socket.on('submit_guess', ({ roomCode, guessedPlayerId }) => {
        const room = roomManager.getRoom(roomCode);

        if (!room) {
            socket.emit('error', { message: 'Room not found' });
            return;
        }

        // Verify sender is Mantri
        const mantriId = gameLogic.findPlayerByRole(room.currentRoles, 'MANTRI');
        if (socket.id !== mantriId) {
            socket.emit('error', { message: 'Only Mantri can guess' });
            return;
        }

        // Verify guessed player exists and is not Raja or Mantri
        const guessedRole = room.currentRoles[guessedPlayerId];
        if (!guessedRole || guessedRole === 'RAJA' || guessedRole === 'MANTRI') {
            socket.emit('error', { message: 'Invalid guess target' });
            return;
        }

        // Calculate scores
        const result = gameLogic.calculateScores(room.currentRoles, guessedPlayerId);
        room.guessResult = result;

        // Update player scores
        room.players.forEach(player => {
            if (result.scores[player.id] !== undefined) {
                player.score += result.scores[player.id];
            }
        });

        room.phase = 'RESULT';

        // Get player names for result
        const getPlayerName = (id) => room.players.find(p => p.id === id)?.name || 'Unknown';

        console.log(`Mantri guessed ${getPlayerName(guessedPlayerId)} - ${result.isCorrectGuess ? 'CORRECT!' : 'WRONG!'}`);

        // Send round result to all players
        io.to(roomCode).emit('round_result', {
            isCorrectGuess: result.isCorrectGuess,
            chorName: getPlayerName(result.chorId),
            guessedName: getPlayerName(guessedPlayerId),
            roleReveal: room.players.map(p => ({
                id: p.id,
                name: p.name,
                role: p.role,
                roleInfo: gameLogic.getRoleInfo(p.role),
                pointsEarned: result.scores[p.id] || 0,
                totalScore: p.score
            })),
            currentRound: room.currentRound,
            totalRounds: room.totalRounds
        });
    });

    /**
     * NEXT ROUND - Move to next round
     */
    socket.on('next_round', ({ roomCode }) => {
        const room = roomManager.getRoom(roomCode);

        if (!room) {
            socket.emit('error', { message: 'Room not found' });
            return;
        }

        if (room.hostId !== socket.id) {
            socket.emit('error', { message: 'Only host can proceed' });
            return;
        }

        // Check if game is over
        if (room.currentRound >= room.totalRounds) {
            endGame(roomCode);
            return;
        }

        // Start next round
        room.currentRound++;
        room.phase = 'ROLE_REVEAL';
        room.guessResult = null;

        // Reassign roles
        room.currentRoles = gameLogic.assignRoles(room.players);
        room.players.forEach(player => {
            player.role = room.currentRoles[player.id];
        });

        console.log(`Round ${room.currentRound} started in room ${roomCode}`);

        // Notify all players
        io.to(roomCode).emit('new_round', {
            currentRound: room.currentRound,
            totalRounds: room.totalRounds,
            phase: room.phase
        });

        // Send each player their new role
        room.players.forEach(player => {
            io.to(player.id).emit('your_role', {
                role: player.role,
                roleInfo: gameLogic.getRoleInfo(player.role)
            });
        });

        // After 3 seconds, reveal Raja
        setTimeout(() => {
            revealRaja(roomCode);
        }, 3000);
    });

    /**
     * VIEW SCOREBOARD - Request current scoreboard
     */
    socket.on('get_scoreboard', ({ roomCode }) => {
        const room = roomManager.getRoom(roomCode);

        if (!room) {
            socket.emit('error', { message: 'Room not found' });
            return;
        }

        const leaderboard = gameLogic.getLeaderboard(room.players);

        socket.emit('scoreboard', {
            leaderboard: leaderboard.map((p, index) => ({
                rank: index + 1,
                name: p.name,
                score: p.score,
                isHost: p.isHost
            })),
            currentRound: room.currentRound,
            totalRounds: room.totalRounds
        });
    });

    /**
     * PLAY AGAIN - Reset game for new session
     */
    socket.on('play_again', ({ roomCode }) => {
        const room = roomManager.getRoom(roomCode);

        if (!room) {
            socket.emit('error', { message: 'Room not found' });
            return;
        }

        if (room.hostId !== socket.id) {
            socket.emit('error', { message: 'Only host can restart' });
            return;
        }

        // Reset game state
        room.status = 'WAITING';
        room.phase = 'LOBBY';
        room.currentRound = 0;
        room.currentRoles = {};
        room.guessResult = null;

        // Reset player scores
        room.players.forEach(player => {
            player.score = 0;
            player.role = null;
        });

        console.log(`Game reset in room ${roomCode}`);

        // Notify all players
        io.to(roomCode).emit('game_reset', {
            room: sanitizeRoom(room),
            message: 'Game has been reset. Waiting for host to start.'
        });
    });

    /**
     * DISCONNECT - Handle player disconnect
     */
    socket.on('disconnect', () => {
        console.log(`Player disconnected: ${socket.id}`);

        const room = roomManager.removePlayer(socket.id);

        if (room) {
            // Notify remaining players
            io.to(room.code).emit('player_left', {
                players: sanitizePlayers(room.players),
                message: 'A player has left the game'
            });

            // If game was in progress and not enough players, end it
            if (room.status === 'PLAYING' && room.players.length < 4) {
                room.status = 'FINISHED';
                io.to(room.code).emit('game_ended', {
                    reason: 'Not enough players',
                    message: 'Game ended due to players leaving'
                });
            }
        }
    });
});

/**
 * Reveal Raja to all players
 */
function revealRaja(roomCode) {
    const room = roomManager.getRoom(roomCode);
    if (!room) return;

    room.phase = 'RAJA_REVEAL';

    const rajaId = gameLogic.findPlayerByRole(room.currentRoles, 'RAJA');
    const raja = room.players.find(p => p.id === rajaId);

    io.to(roomCode).emit('reveal_raja', {
        rajaId: rajaId,
        rajaName: raja?.name,
        phase: room.phase
    });

    // After 2 seconds, reveal Mantri
    setTimeout(() => {
        revealMantri(roomCode);
    }, 2000);
}

/**
 * Reveal Mantri to all players
 */
function revealMantri(roomCode) {
    const room = roomManager.getRoom(roomCode);
    if (!room) return;

    room.phase = 'MANTRI_REVEAL';

    const mantriId = gameLogic.findPlayerByRole(room.currentRoles, 'MANTRI');
    const mantri = room.players.find(p => p.id === mantriId);

    io.to(roomCode).emit('reveal_mantri', {
        mantriId: mantriId,
        mantriName: mantri?.name,
        phase: room.phase
    });

    // After 2 seconds, start guess phase
    setTimeout(() => {
        startGuessPhase(roomCode);
    }, 2000);
}

/**
 * Start the guessing phase
 */
function startGuessPhase(roomCode) {
    const room = roomManager.getRoom(roomCode);
    if (!room) return;

    room.phase = 'GUESS';

    const mantriId = gameLogic.findPlayerByRole(room.currentRoles, 'MANTRI');
    const rajaId = gameLogic.findPlayerByRole(room.currentRoles, 'RAJA');

    // Get players that can be guessed (not Raja, not Mantri)
    const guessablePlayers = room.players
        .filter(p => p.id !== rajaId && p.id !== mantriId)
        .map(p => ({ id: p.id, name: p.name }));

    io.to(roomCode).emit('guess_phase', {
        mantriId: mantriId,
        guessablePlayers: guessablePlayers,
        phase: room.phase,
        timeLimit: 30 // 30 seconds to guess
    });
}

/**
 * End the game and announce winner
 */
function endGame(roomCode) {
    const room = roomManager.getRoom(roomCode);
    if (!room) return;

    room.status = 'FINISHED';
    room.phase = 'GAME_OVER';

    const leaderboard = gameLogic.getLeaderboard(room.players);
    const winners = gameLogic.getWinners(room.players);

    console.log(`Game ended in room ${roomCode}. Winner: ${winners[0]?.name}`);

    io.to(roomCode).emit('game_over', {
        winners: winners.map(w => ({ name: w.name, score: w.score })),
        leaderboard: leaderboard.map((p, index) => ({
            rank: index + 1,
            name: p.name,
            score: p.score,
            isHost: p.isHost
        })),
        totalRounds: room.totalRounds
    });
}

/**
 * Sanitize room data for client (hide sensitive info)
 */
function sanitizeRoom(room) {
    return {
        code: room.code,
        maxPlayers: room.maxPlayers,
        totalRounds: room.totalRounds,
        currentRound: room.currentRound,
        status: room.status,
        phase: room.phase,
        players: sanitizePlayers(room.players)
    };
}

/**
 * Sanitize player data for client
 */
function sanitizePlayers(players) {
    return players.map(p => ({
        id: p.id,
        name: p.name,
        score: p.score,
        isHost: p.isHost,
        isConnected: p.isConnected
    }));
}

// Start server
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
    console.log(`
  🎮 Raja Rani Game Server
  ========================
  Server running on: http://localhost:${PORT}
  Socket.IO ready for connections
  
  Waiting for players...
  `);
});
