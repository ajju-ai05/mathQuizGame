import { createContext, useContext, useState, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useNavigate } from 'react-router-dom';

const GameContext = createContext(null);
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
const DEFAULT_SETTINGS = { timeLimit: 30, difficulty: 'medium', mode: 'quick', questionCount: 10 };

export function GameProvider({ children }) {
  const navigate = useNavigate();
  const socketRef = useRef(null);

  const [username, setUsername]       = useState('');
  const [roomCode, setRoomCode]       = useState('');
  const [isHost, setIsHost]           = useState(false);
  const [players, setPlayers]         = useState([]);
  const [socketId, setSocketId]       = useState('');
  const [question, setQuestion]       = useState(null);
  const [answerResult, setAnswerResult] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [questionEnd, setQuestionEnd] = useState(null);
  const [phase, setPhase]             = useState('idle');
  const [finalScores, setFinalScores] = useState([]);
  const [error, setError]             = useState('');
  const [gameSettings, setGameSettings] = useState(DEFAULT_SETTINGS);
  const [roomSettings, setRoomSettings] = useState(DEFAULT_SETTINGS); // host's current lobby settings

  const showError = (msg) => { setError(msg); setTimeout(() => setError(''), 4000); };

  const getSocket = useCallback(() => {
    if (socketRef.current?.connected) return socketRef.current;
    const s = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
    socketRef.current = s;

    s.on('connect', () => setSocketId(s.id));

    s.on('roomCreated', ({ roomCode: code }) => {
      setRoomCode(code); setIsHost(true); setPhase('lobby');
      setRoomSettings(DEFAULT_SETTINGS); // always start fresh
      navigate('/lobby');
    });
    s.on('joinedRoom', ({ roomCode: code }) => {
      setRoomCode(code); setIsHost(false); setPhase('lobby');
      setRoomSettings(DEFAULT_SETTINGS); // will be overwritten by first playerList
      navigate('/lobby');
    });
    s.on('hostAssigned', () => setIsHost(true));
    s.on('playerList', ({ players: pl, settings }) => {
      setPlayers(pl);
      if (settings) setRoomSettings(settings);
    });
    s.on('gameStarted', ({ settings }) => {
      setGameSettings(settings || DEFAULT_SETTINGS);
      setAnswerResult(null); setQuestionEnd(null); setLeaderboard([]);
      setPhase('starting');
    });
    s.on('question', (q) => {
      setQuestion(q); setAnswerResult(null); setQuestionEnd(null);
      setPhase('question'); navigate('/game');
    });
    s.on('answerResult', (res) => setAnswerResult(res));
    s.on('leaderboardUpdate', ({ scores }) => setLeaderboard(scores));
    s.on('questionEnd', (data) => {
      setQuestionEnd(data); setLeaderboard(data.scores); setPhase('reveal');
    });
    s.on('gameEnd', ({ finalScores: fs }) => {
      setFinalScores(fs); setPhase('finished'); navigate('/results');
    });
    s.on('returnToLobby', () => {
      setPhase('lobby'); setQuestion(null); setAnswerResult(null); setQuestionEnd(null);
      navigate('/lobby');
    });
    s.on('leftRoom', () => {
      setRoomCode(''); setPlayers([]); setPhase('idle');
      setQuestion(null); setAnswerResult(null); setQuestionEnd(null);
      navigate('/play');
    });
    s.on('error', ({ message }) => showError(message));
    return s;
  }, [navigate]);

  const createRoom = useCallback((name) => {
    const s = getSocket(); setUsername(name); s.emit('createRoom', { username: name });
  }, [getSocket]);

  const joinRoom = useCallback((name, code) => {
    const s = getSocket(); setUsername(name); s.emit('joinRoom', { username: name, roomCode: code });
  }, [getSocket]);

  const updateSettings = useCallback((settings) => {
    setRoomSettings(settings);
    socketRef.current?.emit('updateSettings', { roomCode, settings });
  }, [roomCode]);

  const startGame = useCallback((settings) => {
    socketRef.current?.emit('startGame', { roomCode, settings });
  }, [roomCode]);

  const submitAnswer = useCallback((answerIndex) => {
    socketRef.current?.emit('submitAnswer', { roomCode, answerIndex });
  }, [roomCode]);

  const leaveRoom = useCallback(() => {
    socketRef.current?.emit('leaveRoom');
  }, []);

  const playAgain = useCallback(() => {
    socketRef.current?.emit('playAgain', { roomCode });
  }, [roomCode]);

  return (
    <GameContext.Provider value={{
      username, roomCode, isHost,
      players, socketId,
      question, answerResult, leaderboard, questionEnd,
      phase, finalScores, error,
      gameSettings, roomSettings,
      createRoom, joinRoom, startGame, submitAnswer,
      leaveRoom, playAgain, updateSettings,
    }}>
      {children}
    </GameContext.Provider>
  );
}

export const useGame = () => {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
};
