import { Home, Calendar, Users, User as UserIcon } from 'lucide-react';
import { Button } from './ui/button';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const menuItems = [
    { id: 'feed', label: 'Feed', icon: Home },
    { id: 'events', label: 'Eventos', icon: Calendar },
    { id: 'groups', label: 'Grupos', icon: Users },
    { id: 'profile', label: 'Perfil', icon: UserIcon },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 hidden lg:block sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
      <nav className="p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <Button
              key={item.id}
              variant={activeTab === item.id ? 'default' : 'ghost'}
              className="w-full justify-start"
              onClick={() => onTabChange(item.id)}
            >
              <Icon className="size-5 mr-3" />
              {item.label}
            </Button>
          );
        })}
      </nav>
    </aside>
  );
}
