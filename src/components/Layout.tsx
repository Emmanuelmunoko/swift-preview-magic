import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Eye, LayoutDashboard, Camera, Bot, GraduationCap, 
  Shield, FileText, Menu, X 
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/scanner', icon: Camera, label: 'QR & Camera Scan' },
  { path: '/detector', icon: Bot, label: 'AI Detector' },
  { path: '/awareness', icon: GraduationCap, label: 'Awareness & Training' },
  { path: '/financial', icon: Shield, label: 'Financial Protection' },
  { path: '/reports', icon: FileText, label: 'Reports' },
];

const mobileNavItems = [
  { path: '/', icon: LayoutDashboard, label: 'Home' },
  { path: '/scanner', icon: Camera, label: 'Scan' },
  { path: '/detector', icon: Bot, label: 'Detect' },
  { path: '/awareness', icon: GraduationCap, label: 'Learn' },
];

export default function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar for Desktop */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 transform transition-transform duration-200 ease-in-out lg:relative lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
        style={{ backgroundColor: 'hsl(var(--sidebar-background))' }}
      >
        <div className="flex h-full flex-col py-7 px-2">
          <div className="flex items-center justify-between px-4 mb-6">
            <Link to="/" className="flex items-center space-x-2">
              <Eye className="w-6 h-6 text-accent" />
              <h1 className="text-2xl font-extrabold tracking-tight text-sidebar-foreground">
                PhishEye
              </h1>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-2 rounded-lg hover:bg-sidebar-accent text-sidebar-foreground"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="px-4 mb-6">
            <p className="text-xs text-sidebar-foreground/60">Ready to scan</p>
          </div>

          <nav className="flex-1 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-2.5 rounded-lg transition-colors ${
                    active
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent/50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Mobile Header */}
        <header className="lg:hidden flex justify-between items-center p-4 bg-card border-b">
          <h1 className="text-2xl font-bold text-foreground">PhishEye</h1>
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg bg-secondary hover:bg-secondary/80"
          >
            <Menu className="w-6 h-6" />
          </button>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 p-4 md:p-8 pb-24 lg:pb-8 custom-scrollbar overflow-y-auto">
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-lg border-t border-border py-2">
          <div className="flex justify-around">
            {mobileNavItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex flex-col items-center p-2 transition-colors ${
                    active ? 'text-primary' : 'text-muted-foreground'
                  }`}
                >
                  <Icon className="w-5 h-5 mb-1" />
                  <span className="text-xs">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
