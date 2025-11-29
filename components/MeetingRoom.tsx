'use client';
import { useMemo, useState } from 'react';
import {
  CallControls,
  CallingState,
  PaginatedGridLayout,
  SpeakerLayout,
  useCallStateHooks,
  useCall,
} from '@stream-io/video-react-sdk';
import { useRouter, useSearchParams } from 'next/navigation';
import { Users, LayoutList } from 'lucide-react';
import { useUser } from '@clerk/nextjs';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import Loader from './Loader';
import EndCallButton from './EndCallButton';
import RecordingManager from './RecordingManager';
import HostAdmissionControl from './HostAdmissionControl';
import { cn } from '@/lib/utils';

type CallLayoutType = 'grid' | 'speaker-left' | 'speaker-right';

const MeetingRoom = () => {
  const searchParams = useSearchParams();
  const isPersonalRoom = !!searchParams.get('personal');
  const router = useRouter();
  const call = useCall();
  const { user } = useUser();
  const [layout, setLayout] = useState<CallLayoutType>('speaker-left');
  const [showParticipants, setShowParticipants] = useState(false);
  const { useCallCallingState, useParticipants } = useCallStateHooks();

  const callingState = useCallCallingState();
  const participants = useParticipants();

  // Memoize layout component to prevent unnecessary re-renders (BEFORE conditional)
  const CallLayout = useMemo(
    () => {
      switch (layout) {
        case 'grid':
          return <PaginatedGridLayout />;
        case 'speaker-right':
          return <SpeakerLayout participantsBarPosition="left" />;
        default:
          return <SpeakerLayout participantsBarPosition="right" />;
      }
    },
    [layout]
  );

  // Wait for user to join
  if (callingState !== CallingState.JOINED) {
    // Only return loader if still connecting
    return <Loader />;
  }

  return (
    <section className="relative w-full h-screen bg-black text-white overflow-hidden">
      {/* Video Layout Area */}
      <div className="w-full h-full">{CallLayout}</div>

      {/* Top Controls */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-20">
        <div className="text-sm font-semibold">Meeting ({participants?.length || 0})</div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="px-2 py-1 rounded-md bg-gray-700 hover:bg-gray-600 text-xs flex items-center gap-1 transition-colors">
              <LayoutList size={14} />
              Layout
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => setLayout('grid')}>
              Grid
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLayout('speaker-left')}>
              Speaker Left
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setLayout('speaker-right')}>
              Speaker Right
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Bottom Controls */}
      <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-3 pb-4 px-4 bg-gradient-to-t from-black via-black/50 to-transparent z-20">
        <CallControls onLeave={() => router.push('/')} />

        <button
          onClick={() => setShowParticipants(!showParticipants)}
          className={cn(
            'px-3 py-2 rounded-md text-xs font-medium transition-colors flex items-center gap-1',
            showParticipants
              ? 'bg-blue-600 hover:bg-blue-700'
              : 'bg-gray-700 hover:bg-gray-600'
          )}
        >
          <Users size={16} />
          {participants?.length || 0}
        </button>

        {user && <RecordingManager userId={user.id} />}

        {!isPersonalRoom && <EndCallButton />}
      </div>

      {/* Host Admission Control */}
      {call?.state.createdBy?.id === user?.id && <HostAdmissionControl />}

      {/* Participants Sidebar */}
      {showParticipants && (
        <div className="absolute right-0 top-0 bottom-0 w-72 bg-gray-950 border-l border-gray-800 overflow-y-auto z-10">
          <div className="p-4">
            <h3 className="text-sm font-semibold mb-4 border-b border-gray-700 pb-2">Participants ({participants?.length || 0})</h3>
            <div className="space-y-2">
              {participants?.map((participant) => (
                <div key={participant.sessionId} className="p-2 rounded bg-gray-800 text-xs text-gray-200 truncate">
                  {participant.name || 'Anonymous'}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default MeetingRoom;
