import { Users } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Group, User } from '../types';

interface GroupCardProps {
  group: Group;
  currentUser: User;
  onJoin: (groupId: string) => void;
}

export function GroupCard({ group, currentUser, onJoin }: GroupCardProps) {
  const isMember = group.members.includes(currentUser.id);

  return (
    <Card className="overflow-hidden">
      <img
        src={group.image}
        alt={group.name}
        className="w-full h-48 object-cover"
      />
      <div className="p-4 space-y-3">
        <div>
          <h3>{group.name}</h3>
          <p className="text-sm text-gray-600 mt-1">{group.description}</p>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="size-4 text-gray-500" />
            <span className="text-sm text-gray-600">
              {group.members.length} {group.members.length === 1 ? 'membro' : 'membros'}
            </span>
          </div>
          <Badge variant="outline" className="text-xs">
            {group.category}
          </Badge>
        </div>

        <Button
          className="w-full"
          variant={isMember ? "outline" : "default"}
          onClick={() => onJoin(group.id)}
        >
          {isMember ? '✓ Membro' : 'Participar'}
        </Button>
      </div>
    </Card>
  );
}
