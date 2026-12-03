import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../Context/Authcontext.jsx";
import streamtalk from "../picture/streamtalk.png";
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { Plus } from "lucide-react";

function Navbar({ sidebarOpen, setopenSidebar }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, setUser, loading, sessionError, retrySession } = useAuth();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  const searchButton = function () {
    if (!search.trim()) {
      return;
    }
    if (location.pathname.startsWith("/tweet")) {
      navigate(`/tweet/search?q=${encodeURIComponent(search.trim())}`);
    }
    else {
      navigate(`/youtube/search?q=${encodeURIComponent(search.trim())}`);
    }
  };

  const createButton = function () {
    if (location.pathname.startsWith("/tweet")) {
      navigate(`/tweet/create`);
    } else {
      navigate(`/youtube/upload`);
    }
  };

  const handleLogout = async function () {
    await fetch(`https://antonpklive.online/v1/api/user/logout`, {
      method: "POST",
      credentials: "include",
    });
    setUser(null);
    setOpen(false);
  };

  return (
    <nav className="navbar">
      <button
        className="navbar-hamburger"
        onClick={() => setopenSidebar(!sidebarOpen)}
        aria-label={sidebarOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={sidebarOpen}
        aria-controls="main-sidebar"
      >
        ☰
      </button>
      <Link className="navbar-brand" to="/youtube" aria-label="StreamTalk home">
        <img src={streamtalk} alt="StreamTalk" />
      </Link>

      {/* Search */}
      <form className="navbar-search" role="search" onSubmit={(event) => {
        event.preventDefault();
        searchButton();
      }}>
        <input
          type="text"
          placeholder="Search..."
          aria-label="Search videos or tweets"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <button type="submit">Search</button>
      </form>

      {user && (
        <button
          className="navbar-create-btn"
          onClick={createButton}
          aria-label="Create"
        >
          <Plus size={18} strokeWidth={2.5} aria-hidden="true" />
          <span>Create</span>
        </button>
      )}

      {user ? (
        <div
          className="navbar-user"
          key={user._id}
        >
          <button
            className="navbar-user-trigger"
            onClick={() => setOpen(!open)}
            aria-label="Account menu"
            aria-expanded={open}
          >
            <img src={user.avatar} alt={user.fullName} />
            <p>{user.fullName}</p>
          </button>

          {open && (
            <ul className="user-dropdown">
              <li>
                <Link to="/profile" onClick={() => setOpen(false)}>
                  Profile
                </Link>
              </li>
              <li>
                <button onClick={handleLogout}>Logout</button>
              </li>
            </ul>
          )}
        </div>
      ) : loading ? (
        <div className="navbar-user" aria-hidden="true">
          <span className="session-skeleton navbar-account-skeleton" />
        </div>
      ) : sessionError ? (
        <div className="navbar-user">
          <button type="button" className="navbar-user-trigger navbar-session-retry" onClick={retrySession}>
            Retry sign-in check
          </button>
        </div>
      ) : (
        <Link className="navbar-login-link" to="/login">
          Login/Signup
        </Link>
      )}
    </nav>
  );
}

export default Navbar;
