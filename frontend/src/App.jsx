import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { SocketProvider } from './context/SocketContext';
import HomePage from './pages/HomePage';
import CreateRoomPage from './pages/CreateRoomPage';
import JoinRoomPage from './pages/JoinRoomPage';
import LobbyPage from './pages/LobbyPage';
import GamePage from './pages/GamePage';
import RoundResultPage from './pages/RoundResultPage';
import GameOverPage from './pages/GameOverPage';

function App() {
    return (
        <SocketProvider>
            <div className="animated-bg">
                {/* Floating particles */}
                {[...Array(6)].map((_, i) => (
                    <div
                        key={i}
                        className="particle"
                        style={{
                            left: `${Math.random() * 100}%`,
                            animationDelay: `${i * 2}s`,
                            animationDuration: `${15 + Math.random() * 10}s`
                        }}
                    />
                ))}
            </div>
            <Router>
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/create" element={<CreateRoomPage />} />
                    <Route path="/join" element={<JoinRoomPage />} />
                    <Route path="/lobby" element={<LobbyPage />} />
                    <Route path="/game" element={<GamePage />} />
                    <Route path="/result" element={<RoundResultPage />} />
                    <Route path="/gameover" element={<GameOverPage />} />
                </Routes>
            </Router>
        </SocketProvider>
    );
}

export default App;
