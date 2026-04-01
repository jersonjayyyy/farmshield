import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import {
  LayoutDashboard,
  Sprout,
  Thermometer,
  ShieldAlert,
  Droplets,
  TreePine,
  LogOut,
  Leaf,
} from "lucide-react";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/farms", icon: TreePine, label: "My Farms" },
  { to: "/crops", icon: Sprout, label: "Crops" },
  { to: "/sensors", icon: Thermometer, label: "Sensor Data" },
  { to: "/alerts", icon: ShieldAlert, label: "Disease Alerts" },
  { to: "/irrigation", icon: Droplets, label: "Irrigation" },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside style={styles.sidebar}>
      <div style={styles.brand}>
        <div style={styles.brandIcon}>
          <Leaf size={22} />
        </div>
        <div>
          <div style={styles.brandName}>FarmShield</div>
          <div style={styles.brandTag}>AI</div>
        </div>
      </div>
      <nav style={styles.nav}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            style={({ isActive }) => ({
              ...styles.navLink,
              ...(isActive ? styles.navLinkActive : {}),
            })}
          >
            <item.icon size={18} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div style={styles.footer}>
        <div style={styles.userInfo}>
          <div style={styles.avatar}>
            {user?.first_name?.[0] || user?.username?.[0] || "U"}
          </div>
          <div style={styles.userName}>
            <div style={styles.userFullName}>
              {user?.first_name} {user?.last_name}
            </div>
            <div style={styles.userEmail}>{user?.email}</div>
          </div>
        </div>
        <button onClick={handleLogout} style={styles.logoutBtn} title="Log out">
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  );
}

const styles = {
  sidebar: {
    width: 260,
    height: "100vh",
    position: "fixed",
    top: 0,
    left: 0,
    background: "var(--green-950)",
    color: "white",
    display: "flex",
    flexDirection: "column",
    zIndex: 50,
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "24px 24px 20px",
    borderBottom: "1px solid rgba(255,255,255,0.08)",
  },
  brandIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    background: "var(--green-700)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    fontSize: "1.1rem",
    fontWeight: 700,
    letterSpacing: "-0.02em",
  },
  brandTag: {
    fontSize: "0.7rem",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.1em",
    opacity: 0.5,
    marginTop: -2,
  },
  nav: {
    flex: 1,
    padding: "16px 12px",
    display: "flex",
    flexDirection: "column",
    gap: 2,
    overflowY: "auto",
  },
  navLink: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "10px 14px",
    borderRadius: 10,
    color: "rgba(255,255,255,0.6)",
    textDecoration: "none",
    fontSize: "0.9rem",
    fontWeight: 500,
    transition: "all 0.15s ease",
  },
  navLinkActive: {
    background: "rgba(255,255,255,0.1)",
    color: "white",
  },
  footer: {
    padding: "16px",
    borderTop: "1px solid rgba(255,255,255,0.08)",
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  userInfo: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    gap: 10,
    minWidth: 0,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 8,
    background: "var(--green-700)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "0.85rem",
    fontWeight: 700,
    flexShrink: 0,
  },
  userName: { minWidth: 0, flex: 1 },
  userFullName: {
    fontSize: "0.82rem",
    fontWeight: 600,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  userEmail: {
    fontSize: "0.72rem",
    opacity: 0.5,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  logoutBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    border: "none",
    background: "rgba(255,255,255,0.06)",
    color: "rgba(255,255,255,0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    flexShrink: 0,
  },
};
