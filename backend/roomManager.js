/**
 * Room Manager - Handles all room operations
 * Stores rooms in-memory (no database needed)
 */

// In-memory storage for all rooms
const rooms = {};

/**
 * Generate a unique 6-character room code
 */
function generateRoomCode() {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  // Make sure code is unique
  if (rooms[code]) {
    return generateRoomCode();
  }
  return code;
}

/**
 * Create a new game room
 * @param {string} hostId - Socket ID of the host
 * @param {string} hostName - Name of the host player
 * @param {object} settings - Game settings (maxPlayers, totalRounds)
 * @returns {object} - Created room object
 */
function createRoom(hostId, hostName, settings) {
  const roomCode = generateRoomCode();
  
  const room = {
    code: roomCode,
    hostId: hostId,
    maxPlayers: settings.maxPlayers || 4,
    totalRounds: settings.totalRounds || 3,
    currentRound: 0,
    status: 'WAITING', // WAITING, PLAYING, FINISHED
    phase: 'LOBBY', // LOBBY, ROLE_REVEAL, RAJA_REVEAL, MANTRI_REVEAL, GUESS, RESULT
    players: [
      {
        id: hostId,
        name: hostName,
        score: 0,
        role: null,
        isHost: true,
        isConnected: true
      }
    ],
    currentRoles: {},
    guessResult: null
  };
  
  rooms[roomCode] = room;
  console.log(`Room created: ${roomCode} by ${hostName}`);
  return room;
}

/**
 * Join an existing room
 * @param {string} roomCode - Room code to join
 * @param {string} playerId - Socket ID of the player
 * @param {string} playerName - Name of the player
 * @returns {object|null} - Room object or null if join failed
 */
function joinRoom(roomCode, playerId, playerName) {
  const room = rooms[roomCode];
  
  if (!room) {
    return { error: 'Room not found' };
  }
  
  if (room.status !== 'WAITING') {
    return { error: 'Game already in progress' };
  }
  
  if (room.players.length >= room.maxPlayers) {
    return { error: 'Room is full' };
  }
  
  // Check if player name already exists
  const nameExists = room.players.some(p => p.name.toLowerCase() === playerName.toLowerCase());
  if (nameExists) {
    return { error: 'Name already taken in this room' };
  }
  
  room.players.push({
    id: playerId,
    name: playerName,
    score: 0,
    role: null,
    isHost: false,
    isConnected: true
  });
  
  console.log(`${playerName} joined room ${roomCode}`);
  return room;
}

/**
 * Get a room by code
 * @param {string} roomCode - Room code
 * @returns {object|null} - Room object or null
 */
function getRoom(roomCode) {
  return rooms[roomCode] || null;
}

/**
 * Get room by player ID
 * @param {string} playerId - Socket ID of the player
 * @returns {object|null} - Room object or null
 */
function getRoomByPlayerId(playerId) {
  for (const code in rooms) {
    const room = rooms[code];
    if (room.players.some(p => p.id === playerId)) {
      return room;
    }
  }
  return null;
}

/**
 * Remove a player from their room
 * @param {string} playerId - Socket ID of the player
 * @returns {object|null} - Updated room or null
 */
function removePlayer(playerId) {
  const room = getRoomByPlayerId(playerId);
  
  if (!room) return null;
  
  const playerIndex = room.players.findIndex(p => p.id === playerId);
  if (playerIndex === -1) return null;
  
  const player = room.players[playerIndex];
  room.players.splice(playerIndex, 1);
  
  console.log(`${player.name} left room ${room.code}`);
  
  // If room is empty, delete it
  if (room.players.length === 0) {
    delete rooms[room.code];
    console.log(`Room ${room.code} deleted (empty)`);
    return null;
  }
  
  // If host left, assign new host
  if (player.isHost && room.players.length > 0) {
    room.players[0].isHost = true;
    room.hostId = room.players[0].id;
    console.log(`${room.players[0].name} is now the host`);
  }
  
  return room;
}

/**
 * Update room data
 * @param {string} roomCode - Room code
 * @param {object} updates - Fields to update
 * @returns {object|null} - Updated room or null
 */
function updateRoom(roomCode, updates) {
  const room = rooms[roomCode];
  if (!room) return null;
  
  Object.assign(room, updates);
  return room;
}

/**
 * Delete a room
 * @param {string} roomCode - Room code to delete
 */
function deleteRoom(roomCode) {
  if (rooms[roomCode]) {
    delete rooms[roomCode];
    console.log(`Room ${roomCode} deleted`);
  }
}

/**
 * Get player from room
 * @param {string} roomCode - Room code
 * @param {string} playerId - Player socket ID
 * @returns {object|null} - Player object or null
 */
function getPlayer(roomCode, playerId) {
  const room = rooms[roomCode];
  if (!room) return null;
  return room.players.find(p => p.id === playerId) || null;
}

/**
 * Update player in room
 * @param {string} roomCode - Room code
 * @param {string} playerId - Player socket ID
 * @param {object} updates - Fields to update
 * @returns {object|null} - Updated player or null
 */
function updatePlayer(roomCode, playerId, updates) {
  const room = rooms[roomCode];
  if (!room) return null;
  
  const player = room.players.find(p => p.id === playerId);
  if (!player) return null;
  
  Object.assign(player, updates);
  return player;
}

module.exports = {
  createRoom,
  joinRoom,
  getRoom,
  getRoomByPlayerId,
  removePlayer,
  updateRoom,
  deleteRoom,
  getPlayer,
  updatePlayer,
  generateRoomCode
};
