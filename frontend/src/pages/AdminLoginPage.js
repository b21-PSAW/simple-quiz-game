import AdminLogin from '../components/AdminLogin'

function AdminLoginPage({ onLogin, onStatusChange, theme, onToggleTheme }) {
  return <AdminLogin onLogin={onLogin} onStatusChange={onStatusChange} theme={theme} onToggleTheme={onToggleTheme} />
}

export default AdminLoginPage
