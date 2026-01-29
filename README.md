# 🏰 Raja Rani - Multiplayer Game

A real-time multiplayer web game based on the traditional Indian game **Raja Mantri Chor Sipahi**.

![Game Preview](https://img.shields.io/badge/Status-Ready%20to%20Play-green)
![Tech](https://img.shields.io/badge/Tech-React%20%2B%20Node.js%20%2B%20Socket.IO-blue)

## 🎮 Game Overview

Raja Rani is a classic Indian strategy game where:
- **4-8 players** join a room
- Each round, players get **secret roles**
- **Raja** (King) earns 1000 points
- **Mantri** (Minister) must guess who is the Chor
- **Chor** (Thief) tries to hide
- **Sipahi** (Soldier) hopes Chor gets caught

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- npm or yarn

### Installation

1. **Clone the project**
   ```bash
   cd "raja project"
   ```

2. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

### Running the Game

1. **Start the Backend Server** (Terminal 1)
   ```bash
   cd backend
   npm start
   ```
   Server runs on http://localhost:3001

2. **Start the Frontend** (Terminal 2)
   ```bash
   cd frontend
   npm run dev
   ```
   Frontend runs on http://localhost:5173

3. **Open multiple browser windows** to simulate multiplayer

## 📖 How to Play

1. **Enter your name** on the home page
2. **Create a room** or **Join with a code**
3. Wait for **4 players minimum**
4. Host clicks **Start Game**
5. View your **secret role**
6. **Raja** and **Mantri** are revealed publicly
7. **Mantri** guesses who is the **Chor**
8. Points are awarded based on the guess
9. Repeat for multiple rounds
10. **Highest score wins!**

## 🎯 Scoring System

| Role | Scenario | Points |
|------|----------|--------|
| Raja 👑 | Always | 1000 |
| Mantri 🎩 | Correct guess | 500 |
| Mantri 🎩 | Wrong guess | 0 |
| Chor 🦹 | Not caught | 500 |
| Chor 🦹 | Caught | 0 |
| Sipahi 🛡️ | Chor caught | 500 |
| Sipahi 🛡️ | Chor escaped | 0 |

## 🏗️ Project Structure

```
raja project/
├── backend/
│   ├── server.js       # Express + Socket.IO server
│   ├── roomManager.js  # Room management
│   ├── gameLogic.js    # Game rules & scoring
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── HomePage.jsx
│   │   │   ├── CreateRoomPage.jsx
│   │   │   ├── JoinRoomPage.jsx
│   │   │   ├── LobbyPage.jsx
│   │   │   ├── GamePage.jsx
│   │   │   ├── RoundResultPage.jsx
│   │   │   └── GameOverPage.jsx
│   │   ├── context/
│   │   │   └── SocketContext.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   └── package.json
│
└── README.md
```

## 🛠️ Tech Stack

### Frontend
- React 18
- React Router DOM
- Socket.IO Client
- Tailwind CSS
- Vite

### Backend
- Node.js
- Express
- Socket.IO
- In-memory storage

## 📡 Socket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `create_room` | Client → Server | Create new room |
| `join_room` | Client → Server | Join existing room |
| `start_game` | Client → Server | Host starts game |
| `your_role` | Server → Client | Private role assignment |
| `reveal_raja` | Server → All | Raja revealed |
| `reveal_mantri` | Server → All | Mantri revealed |
| `submit_guess` | Client → Server | Mantri's guess |
| `round_result` | Server → All | Round outcome |
| `game_over` | Server → All | Final results |

## 🎨 Features

- ✅ Real-time multiplayer
- ✅ Beautiful UI with glassmorphism
- ✅ Responsive design (mobile-friendly)
- ✅ Room code sharing
- ✅ Multiple rounds
- ✅ Live scoreboard
- ✅ Animated role cards
- ✅ Play again feature

## 📝 For College Project

This project demonstrates:
- Real-time web communication (Socket.IO)
- React state management
- Node.js server development
- Modern CSS techniques
- Multiplayer game logic

Perfect for:
- Web development courses
- Final year projects
- Learning real-time apps

## 🤝 Contributing

Feel free to fork and improve!

## 📄 License

MIT License - Use freely for educational purposes.

---

Made with ❤️ for learning and fun!
