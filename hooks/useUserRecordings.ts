import { useState, useCallback, useEffect } from 'react';

interface RecordingData {
  userId: string;
  callId: string;
  recordingData: any;
  savedAt: string;
}

export const useUserRecordings = (userId: string) => {
  const [recordings, setRecordings] = useState<RecordingData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch user's recordings
  const fetchRecordings = useCallback(async () => {
    if (!userId) return;
    setIsLoading(true);
    try {
      const response = await fetch('/api/recordings');
      if (!response.ok) throw new Error('Failed to fetch recordings');
      const data = await response.json();
      setRecordings(data.recordings || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  // Save a recording
  const saveRecording = useCallback(
    async (recordingData: any) => {
      try {
        const response = await fetch('/api/recordings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId, recordingData }),
        });

        if (!response.ok) throw new Error('Failed to save recording');
        await fetchRecordings(); // Refresh list
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to save');
        return false;
      }
    },
    [userId, fetchRecordings]
  );

  // Delete a recording
  const deleteRecording = useCallback(
    async (recordingId: number) => {
      try {
        const response = await fetch('/api/recordings', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ recordingId }),
        });

        if (!response.ok) throw new Error('Failed to delete recording');
        await fetchRecordings(); // Refresh list
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete');
        return false;
      }
    },
    [fetchRecordings]
  );

  // Initial fetch on mount
  useEffect(() => {
    fetchRecordings();
  }, [fetchRecordings]);

  return {
    recordings,
    isLoading,
    error,
    fetchRecordings,
    saveRecording,
    deleteRecording,
  };
};
