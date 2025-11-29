'use client';
import { useEffect, useState } from 'react';
import {
  DeviceSettings,
  VideoPreview,
  useCall,
  useCallStateHooks,
} from '@stream-io/video-react-sdk';

import Alert from './Alert';
import { Button } from './ui/button';

const MeetingSetup = ({
  setIsSetupComplete,
}: {
  setIsSetupComplete: (value: boolean) => void;
}) => {
  // https://getstream.io/video/docs/react/guides/call-and-participant-state/#call-state
  const { useCallEndedAt, useCallStartsAt } = useCallStateHooks();
  const callStartsAt = useCallStartsAt();
  const callEndedAt = useCallEndedAt();
  const callTimeNotArrived =
    callStartsAt && new Date(callStartsAt) > new Date();
  const callHasEnded = !!callEndedAt;

  const call = useCall();

  if (!call) {
    throw new Error(
      'useStreamCall must be used within a StreamCall component.',
    );
  }

  // https://getstream.io/video/docs/react/ui-cookbook/replacing-call-controls/
  const [isMicCamToggled, setIsMicCamToggled] = useState(false);

  useEffect(() => {
    if (isMicCamToggled) {
      call.camera.disable();
      call.microphone.disable();
    } else {
      call.camera.enable();
      call.microphone.enable();
    }
  }, [isMicCamToggled, call]);

  // Ensure camera and microphone state is synced
  useEffect(() => {
    // Sync device states on component mount
    if (!isMicCamToggled) {
      call.camera.enable().catch(() => {
        console.log('Camera enable error (may not be available)');
      });
      call.microphone.enable().catch(() => {
        console.log('Microphone enable error (may not be available)');
      });
    }
  }, [isMicCamToggled, call]);

  if (callTimeNotArrived)
    return (
      <Alert
        title={`Your Meeting has not started yet. It is scheduled for ${callStartsAt.toLocaleString()}`}
      />
    );

  if (callHasEnded)
    return (
      <Alert
        title="The call has been ended by the host"
        iconUrl="/icons/call-ended.svg"
      />
    );

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-3 text-white">
      <h1 className="text-center text-2xl font-bold">Setup</h1>
      <VideoPreview />
      <div className="flex h-16 items-center justify-center gap-3">
        <label className="flex items-center justify-center gap-2 font-medium">
          <input
            type="checkbox"
            checked={isMicCamToggled}
            onChange={(e) => setIsMicCamToggled(e.target.checked)}
          />
          Join with mic and camera off
        </label>
        <DeviceSettings />
      </div>
      <Button
        className="rounded-md bg-green-500 px-4 py-2.5 hover:bg-green-600 transition-colors disabled:opacity-50"
        onClick={async () => {
          try {
            // Join the call first
            await call.join();
            
            // Then enable camera and microphone based on user preference
            if (!isMicCamToggled) {
              await call.camera.enable();
              await call.microphone.enable();
            } else {
              await call.camera.disable();
              await call.microphone.disable();
            }
            
            setIsSetupComplete(true);
          } catch (error) {
            console.error('Error joining call:', error);
            // Show error notification
            alert('Failed to join meeting. Please try again.');
          }
        }}
      >
        Join meeting
      </Button>
    </div>
  );
};

export default MeetingSetup;
