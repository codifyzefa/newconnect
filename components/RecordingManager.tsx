'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useCall } from '@stream-io/video-react-sdk';
import { Video, VideoOff } from 'lucide-react';
import { useToast } from './ui/use-toast';

const RecordingManager = ({ userId }: { userId: string }) => {
  const call = useCall();
  const { toast } = useToast();
  const [isRecording, setIsRecording] = useState(false);
  const [recordingStartTime, setRecordingStartTime] = useState<Date | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const startRecording = useCallback(async () => {
    if (!call) return;
    try {
      setIsRecording(true);
      setRecordingStartTime(new Date());
      setElapsedSeconds(0);
      toast({ title: 'Recording Started' });
    } catch (error) {
      console.error('Error starting recording:', error);
      toast({ title: 'Recording Error', description: 'Failed to start', variant: 'destructive' });
      setIsRecording(false);
    }
  }, [call, toast]);

  const stopRecording = useCallback(async () => {
    if (!call || !recordingStartTime) return;
    try {
      const duration = Math.floor((new Date().getTime() - recordingStartTime.getTime()) / 1000);
      
      const userRecordings = JSON.parse(localStorage.getItem(`recordings_${userId}`) || '[]');
      userRecordings.push({
        userId,
        callId: call.id,
        startTime: recordingStartTime.toISOString(),
        endTime: new Date().toISOString(),
        duration,
      });
      localStorage.setItem(`recordings_${userId}`, JSON.stringify(userRecordings));

      setIsRecording(false);
      setRecordingStartTime(null);
      setElapsedSeconds(0);
      
      toast({ title: 'Recording Saved' });
    } catch (error) {
      console.error('Error stopping recording:', error);
      toast({ title: 'Error', description: 'Failed to stop', variant: 'destructive' });
    }
  }, [call, recordingStartTime, userId, toast]);

  const formatTime = useMemo(() => (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);

  useEffect(() => {
    if (!isRecording) return;
    const interval = setInterval(() => {
      setElapsedSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isRecording]);

  return (
    <div className="flex items-center gap-2">
      {isRecording && (
        <div className="flex items-center gap-2 px-2 py-1 rounded bg-red-600/30 border border-red-600">
          <div className="h-2 w-2 rounded-full bg-red-600 animate-pulse" />
          <span className="text-xs font-mono text-red-500">{formatTime(elapsedSeconds)}</span>
        </div>
      )}
      {!isRecording ? (
        <button
          onClick={startRecording}
          className="p-2 rounded-full bg-red-600 hover:bg-red-700 transition-colors text-white"
          title="Start recording"
        >
          <Video size={16} />
        </button>
      ) : (
        <button
          onClick={stopRecording}
          className="p-2 rounded-full bg-red-700 hover:bg-red-800 transition-colors text-white"
          title="Stop recording"
        >
          <VideoOff size={16} />
        </button>
      )}
    </div>
  );
};

export default RecordingManager;
