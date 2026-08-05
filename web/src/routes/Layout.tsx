import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";

const navLinkClass = ({ isActive }: { isActive: boolean }) => (isActive ? "active" : undefined);

export default function Layout({ children }: { children: ReactNode }) {
  const { signOut } = useAuth();

  return (
    <div>
      <nav className="navbar">
        <div className="navbar-inner">
          <NavLink to="/" end>
            <img className="logo" src="/logo-color.png" alt="Abfrage3" />
          </NavLink>
          <ul className="nav left">
            <li>
              <NavLink to="/" end className={navLinkClass} title="Home">
                <img src="/img/home.svg" className="nav-image" alt="Home" />
              </NavLink>
            </li>
            <li>
              <NavLink to="/quiz" className={navLinkClass}>
                Test
              </NavLink>
            </li>
            <li>
              <NavLink to="/word-lists" className={navLinkClass}>
                Word lists
              </NavLink>
            </li>
          </ul>
          <ul className="nav right">
            <li>
              <NavLink to="/friends" className={navLinkClass} title="Users">
                <img src="/img/multiple-user.svg" className="nav-image" alt="Users" />
              </NavLink>
            </li>
            <li>
              <NavLink to="/settings" className={navLinkClass} title="Settings">
                <img src="/img/settings-white.svg" className="nav-image" alt="Settings" />
              </NavLink>
            </li>
            <li>
              <a
                href="#"
                title="Logout"
                onClick={(e) => {
                  e.preventDefault();
                  signOut();
                }}
              >
                <img src="/img/logout.svg" className="nav-image" alt="Logout" />
              </a>
            </li>
          </ul>
        </div>
      </nav>
      <main className="content-width" style={{ paddingBottom: 40 }}>
        {children}
      </main>
    </div>
  );
}
