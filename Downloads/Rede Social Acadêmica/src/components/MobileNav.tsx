import { Home, Calendar, Users, User as UserIcon } from 'lucide-react';
import { Button } from './ui/button';

interface MobileNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function MobileNav({ activeTab, onTabChange }: MobileNavProps) {
  const menuItems = [
    { id: 'feed', label: 'Feed', icon: Home },
    { id: 'events', label: 'Eventos', icon: Calendar },
    { id: 'groups', label: 'Grupos', icon: Users },
    { id: 'profile', label: 'Perfil', icon: UserIcon },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="grid grid-cols-4 gap-1 p-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <Button
              key={item.id}
              variant="ghost"
              className={`flex flex-col items-center gap-1 h-auto py-2 ${
                isActive ? 'text-indigo-600' : 'text-gray-600'
              }`}
              onClick={() => onTabChange(item.id)}
            >
              <Icon className={`size-5 ${isActive ? 'fill-current' : ''}`} />
              <span className="text-xs">{item.label}</span>
            </Button>
          );
        })}
      </div>
    </nav>
  );
}
