import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom'
import LogCreatePage from './pages/LogCreatePage'
import LogListPage from './pages/LogListPage'
import LogDetailPage from './pages/LogDetailPage'
import MonthlyStatsPage from './pages/MonthlyStatsPage'

function Navigation() {
  const location = useLocation()

  return (
    <nav className="navigation">
      <Link
        to="/create"
        className={location.pathname === '/create' ? 'active' : ''}
      >
        ログ作成
      </Link>
      <Link
        to="/"
        className={location.pathname === '/' ? 'active' : ''}
      >
        ログ一覧
      </Link>
      <Link
        to="/stats"
        className={location.pathname === '/stats' ? 'active' : ''}
      >
        月別集計
      </Link>
    </nav>
  )
}

function App() {
  return (
    <Router>
      <div className="container">
        <h1>Relation Emotion Log</h1>
        <Navigation />
        <Routes>
          <Route path="/" element={<LogListPage />} />
          <Route path="/create" element={<LogCreatePage />} />
          <Route path="/logs/:id" element={<LogDetailPage />} />
          <Route path="/stats" element={<MonthlyStatsPage />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App