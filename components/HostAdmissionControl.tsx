'use client';

import { useState, useEffect } from 'react';
import { useCall } from '@stream-io/video-react-sdk';
import { useUser } from '@clerk/nextjs';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from './ui/dialog';
import { useToast } from './ui/use-toast';

interface PendingUser {
  userId: string;
  userName: string;
  requestedAt: Date;
}

const HostAdmissionControl = () => {
  const call = useCall();
  const { user } = useUser();
  const { toast } = useToast();
  const [pendingUsers, setPendingUsers] = useState<PendingUser[]>([]);
  const [showModal, setShowModal] = useState(false);

  // Get pending users from call state (must be BEFORE conditional return)
  useEffect(() => {
    if (!call) return;

    // Check for users requesting to join
    const pending = call.state.custom?.pending_users || [];
    setPendingUsers(pending);

    if (pending.length > 0) {
      setShowModal(true);
    }
  }, [call, call?.state.custom]);

  // Check if current user is host
  const isHost = call?.state.createdBy?.id === user?.id;

  if (!isHost) return null;

  const handleAdmit = async (userId: string) => {
    try {
      if (!call) return;

      // Update call state to admit user
      const updatedPending = pendingUsers.filter((u) => u.userId !== userId);
      await call.update({
        custom: {
          ...call.state.custom,
          pending_users: updatedPending,
          admitted_users: [
            ...(call.state.custom?.admitted_users || []),
            userId,
          ],
        },
      });

      setPendingUsers(updatedPending);
      toast({
        title: 'User Admitted',
        description: 'User has been allowed to join the call',
      });
    } catch (error) {
      console.error('Error admitting user:', error);
      toast({
        title: 'Error',
        description: 'Failed to admit user',
        variant: 'destructive',
      });
    }
  };

  const handleReject = async (userId: string) => {
    try {
      if (!call) return;

      const updatedPending = pendingUsers.filter((u) => u.userId !== userId);
      await call.update({
        custom: {
          ...call.state.custom,
          pending_users: updatedPending,
          rejected_users: [
            ...(call.state.custom?.rejected_users || []),
            userId,
          ],
        },
      });

      setPendingUsers(updatedPending);
      toast({
        title: 'User Rejected',
        description: 'User request has been declined',
      });
    } catch (error) {
      console.error('Error rejecting user:', error);
      toast({
        title: 'Error',
        description: 'Failed to reject user',
        variant: 'destructive',
      });
    }
  };

  return (
    <>
      {/* Badge showing pending requests */}
      {pendingUsers.length > 0 && (
        <button
          onClick={() => setShowModal(true)}
          className="fixed top-16 left-4 flex items-center gap-2 px-3 py-2 bg-amber-600 hover:bg-amber-700 rounded-lg text-sm font-semibold text-white transition-colors z-50"
        >
          <Clock size={16} />
          {pendingUsers.length} Waiting to Join
        </button>
      )}

      {/* Admission Modal */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-md bg-gray-900 border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-white">
              Admit Users to Call
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              {pendingUsers.length} user{pendingUsers.length !== 1 ? 's' : ''} requesting to join
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {pendingUsers.map((pendingUser) => (
              <div
                key={pendingUser.userId}
                className="flex items-center justify-between p-3 bg-gray-800 rounded-lg border border-gray-700"
              >
                <div className="flex-1">
                  <p className="text-white font-medium">{pendingUser.userName}</p>
                  <p className="text-xs text-gray-400">
                    Requested {new Date(pendingUser.requestedAt).toLocaleTimeString()}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleAdmit(pendingUser.userId)}
                    className="p-2 bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
                    title="Admit user"
                  >
                    <CheckCircle size={18} className="text-white" />
                  </button>
                  <button
                    onClick={() => handleReject(pendingUser.userId)}
                    className="p-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                    title="Reject user"
                  >
                    <XCircle size={18} className="text-white" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {pendingUsers.length === 0 && (
            <div className="py-6 text-center text-gray-400">
              No pending requests
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default HostAdmissionControl;
