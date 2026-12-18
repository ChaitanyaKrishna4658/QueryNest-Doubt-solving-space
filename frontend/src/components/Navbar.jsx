function Navbar({ user, currentPage, onNavigate, onLogout }) {
  return (
    <header className="site-header">
      <div className="brand" onClick={() => onNavigate('home')} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && onNavigate('home')}>
        <span className="brand-mark">Q</span>
        <span className="brand-name">QueryNest</span>
      </div>

      <nav className="main-nav">
        <a href="#home" className={currentPage === 'home' ? 'active' : ''} onClick={(e) => { e.preventDefault(); onNavigate('home') }}>Home</a>
        <a href="#questions" className={currentPage === 'questions' ? 'active' : ''} onClick={(e) => { e.preventDefault(); onNavigate('questions') }}>Questions</a>
        {user ? (
          <>
            <span className="nav-user">Signed in as <strong>{user.name}</strong> <span className="role-pill">· {user.role}</span></span>
            <button className="nav-btn" onClick={onLogout}>Log out</button>
          </>
        ) : (
          <a href="#login" className={currentPage === 'login' ? 'active' : ''} onClick={(e) => { e.preventDefault(); onNavigate('login') }}>Login</a>
        )}
      </nav>
    </header>
  )
}

export default Navbar
