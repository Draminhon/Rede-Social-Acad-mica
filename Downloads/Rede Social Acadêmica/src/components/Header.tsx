import { GraduationCap, Bell, LogOut } from 'lucide-react';
import { Button } from './ui/button';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { User } from '../types';

interface HeaderProps {
  currentUser: User;
  onLogout: () => void;
}

export function Header({ currentUser, onLogout }: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <GraduationCap className="size-8 text-indigo-600" />
          <span className="text-indigo-600">Campus Social</span>
        </div>

        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="size-5" />
            <span className="absolute top-1 right-1 size-2 bg-red-500 rounded-full" />
          </Button>

          <div className="flex items-center gap-3">
            <Avatar className="size-8">
              <AvatarImage src={currentUser.photo} alt={currentUser.name} />
              <AvatarFallback>{currentUser.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="hidden md:block">
              <p className="text-sm">{currentUser.name}</p>
              <p className="text-xs text-gray-500">{currentUser.course}</p>
            </div>
          </div>

          <Button variant="ghost" size="icon" onClick={onLogout} title="Sair">
            <LogOut className="size-5" />
          </Button>
        </div>
      </div>
    </header>
  );
}
