import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { GameProvider } from './context/GameContext';
import AuthPage from './pages/AuthPage';
import LoginPage from './pages/LoginPage';
import LobbyPage from './pages/LobbyPage';
import GamePage from './pages/GamePage';
import ResultsPage from './pages/ResultsPage';

export default function App() {
  return (
    <BrowserRouter>
      <GameProvider>
        <Routes>
          <Route path="/"        element={<AuthPage />} />
          <Route path="/play"    element={<LoginPage />} />
          <Route path="/lobby"   element={<LobbyPage />} />
          <Route path="/game"    element={<GamePage />} />
          <Route path="/results" element={<ResultsPage />} />
        </Routes>
      </GameProvider>
    </BrowserRouter>
  );
}
