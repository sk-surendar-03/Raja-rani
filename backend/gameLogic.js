/**
 * Game Logic - Handles all game rules and scoring
 * Raja Rani (Raja Mantri Chor Sipahi) game mechanics
 */

// Role definitions with points and emojis
const ROLES = {
    RAJA: {
        name: 'Raja',
        emoji: '👑',
        color: '#fbbf24',
        basePoints: 1000,
        description: 'The King - Always earns 1000 points'
    },
    MANTRI: {
        name: 'Mantri',
        emoji: '🎩',
        color: '#a855f7',
        basePoints: 500,
        description: 'The Minister - Earns 500 if guesses Chor correctly'
    },
    CHOR: {
        name: 'Chor',
        emoji: '🦹',
        color: '#ef4444',
        basePoints: 500,
        description: 'The Thief - Earns 500 if not caught by Mantri'
    },
    SIPAHI: {
        name: 'Sipahi',
        emoji: '🛡️',
        color: '#3b82f6',
        basePoints: 500,
        description: 'The Soldier - Earns 500 if Chor is caught'
    }
};

/**
 * Shuffle an array using Fisher-Yates algorithm
 * @param {array} array - Array to shuffle
 * @returns {array} - Shuffled array
 */
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

/**
 * Assign roles to players randomly
 * For 4 players: Raja, Mantri, Chor, Sipahi (1 each)
 * For 5+ players: Additional Sipahis
 * @param {array} players - Array of player objects
 * @returns {object} - Object mapping player IDs to roles
 */
function assignRoles(players) {
    const numPlayers = players.length;

    // Base roles (always need these 4)
    let rolePool = ['RAJA', 'MANTRI', 'CHOR', 'SIPAHI'];

    // Add extra Sipahis for more than 4 players
    for (let i = 4; i < numPlayers; i++) {
        rolePool.push('SIPAHI');
    }

    // Shuffle roles
    const shuffledRoles = shuffleArray(rolePool);

    // Assign roles to players
    const roleAssignments = {};
    players.forEach((player, index) => {
        roleAssignments[player.id] = shuffledRoles[index];
    });

    return roleAssignments;
}

/**
 * Calculate scores based on Mantri's guess
 * @param {object} roleAssignments - Object mapping player IDs to roles
 * @param {string} guessedPlayerId - Player ID that Mantri guessed as Chor
 * @returns {object} - Object with scores and result info
 */
function calculateScores(roleAssignments, guessedPlayerId) {
    // Find who has each role
    let rajaId = null, mantriId = null, chorId = null, sipahiIds = [];

    for (const playerId in roleAssignments) {
        const role = roleAssignments[playerId];
        switch (role) {
            case 'RAJA':
                rajaId = playerId;
                break;
            case 'MANTRI':
                mantriId = playerId;
                break;
            case 'CHOR':
                chorId = playerId;
                break;
            case 'SIPAHI':
                sipahiIds.push(playerId);
                break;
        }
    }

    // Check if Mantri's guess is correct
    const isCorrectGuess = guessedPlayerId === chorId;

    // Calculate scores
    const scores = {};

    // Raja always gets 1000
    scores[rajaId] = ROLES.RAJA.basePoints;

    if (isCorrectGuess) {
        // Mantri guessed correctly
        scores[mantriId] = ROLES.MANTRI.basePoints; // Mantri gets 500
        scores[chorId] = 0; // Chor gets nothing
        sipahiIds.forEach(id => {
            scores[id] = ROLES.SIPAHI.basePoints; // Sipahi gets 500
        });
    } else {
        // Mantri guessed wrong
        scores[mantriId] = 0; // Mantri gets nothing
        scores[chorId] = ROLES.CHOR.basePoints; // Chor gets 500
        sipahiIds.forEach(id => {
            scores[id] = 0; // Sipahi gets nothing
        });
    }

    return {
        scores,
        isCorrectGuess,
        chorId,
        guessedPlayerId,
        rajaId,
        mantriId,
        sipahiIds
    };
}

/**
 * Get role info for a role key
 * @param {string} roleKey - Role key (RAJA, MANTRI, etc.)
 * @returns {object} - Role info object
 */
function getRoleInfo(roleKey) {
    return ROLES[roleKey] || null;
}

/**
 * Find player with specific role
 * @param {object} roleAssignments - Object mapping player IDs to roles
 * @param {string} role - Role to find
 * @returns {string|null} - Player ID or null
 */
function findPlayerByRole(roleAssignments, role) {
    for (const playerId in roleAssignments) {
        if (roleAssignments[playerId] === role) {
            return playerId;
        }
    }
    return null;
}

/**
 * Get leaderboard sorted by score
 * @param {array} players - Array of player objects with scores
 * @returns {array} - Sorted array of players
 */
function getLeaderboard(players) {
    return [...players].sort((a, b) => b.score - a.score);
}

/**
 * Determine winner(s) from players
 * @param {array} players - Array of player objects with scores
 * @returns {array} - Array of winner player objects
 */
function getWinners(players) {
    const leaderboard = getLeaderboard(players);
    const highestScore = leaderboard[0].score;
    return leaderboard.filter(p => p.score === highestScore);
}

module.exports = {
    ROLES,
    assignRoles,
    calculateScores,
    getRoleInfo,
    findPlayerByRole,
    getLeaderboard,
    getWinners,
    shuffleArray
};
