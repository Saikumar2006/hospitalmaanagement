
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  ClipboardList,
  LogOut,
  Activity,
  Hospital
} from "lucide-react";

function Sidebar() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const links = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Patients", path: "/patients", icon: Users },
    { name: "Doctors", path: "/doctors", icon: Stethoscope },
    { name: "Admissions", path: "/admissions", icon: ClipboardList }
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon"><Hospital size={25} /></div>
        <div>
          <h2>CarePoint</h2>
          <span>Hospital Management</span>
        </div>
      </div>

      <div className="sidebar-label">MAIN MENU</div>

      <nav>
        {links.map((link) => {
          const Icon = link.icon;

          return (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <Icon size={19} />
              <span>{link.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="system-status">
          <Activity size={18} />
          <span>System Online</span>
        </div>

        <button className="logout-btn" onClick={logout}>
          <LogOut size={19} />
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
