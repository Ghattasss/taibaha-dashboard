import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Shield, LayoutDashboard, AlertTriangle, Link2, Map, LogOut, Users } from 'lucide-react';
import { Button } from './ui/button';
import { cn } from './ui/utils';
import { toast } from 'sonner';

interface LayoutProps {
  children: ReactNode;
  onLogout?: () => void;
}

export function Layout({ children, onLogout }: LayoutProps) {
  const location = useLocation();
  
  const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'لوحة التحكم' },
    { path: '/attacks', icon: AlertTriangle, label: 'الهجمات' },
    { path: '/honeypots', icon: Link2, label: 'روابط Honeypot' },
    { path: '/geo-map', icon: Map, label: 'الخريطة الجغرافية' },
    { path: '/student-logins', icon: Users, label: 'آخر الزيارات للطلاب' },
  ];
  
  const handleLogout = () => {
    toast.success('تم تسجيل الخروج بنجاح');
    onLogout?.();
  };
  
  return (
    <div className="min-h-screen bg-slate-950" dir="rtl">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-white">نظام مراقبة Honeypot</h1>
                <p className="text-slate-400 text-sm">حماية متقدمة ضد الهجمات الإلكترونية</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-lg">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-green-500 text-sm">نشط</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20 hover:text-red-300"
              >
                <LogOut className="w-4 h-4 ml-2" />
                تسجيل الخروج
              </Button>
            </div>
          </div>
        </div>
      </header>
      
      {/* Navigation */}
      <nav className="border-b border-slate-800 bg-slate-900/30">
        <div className="container mx-auto px-6">
          <div className="flex gap-1">
            {navItems.map(({ path, icon: Icon, label }) => {
              const isActive = location.pathname === path;
              return (
                <Link
                  key={path}
                  to={path}
                  className={cn(
                    "flex items-center gap-2 px-4 py-3 border-b-2 transition-colors",
                    isActive
                      ? "border-cyan-500 text-cyan-400 bg-cyan-500/10"
                      : "border-transparent text-slate-400 hover:text-slate-300 hover:bg-slate-800/50"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
      
      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {children}
      </main>
    </div>
  );
}
