import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';

// Store recordings in memory (in production, use a database)
const recordings = new Map<
  string,
  Array<{
    userId: string;
    callId: string;
    recordingData: any;
    savedAt: string;
  }>
>();

export async function POST(request: NextRequest) {
  try {
    const user = await currentUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { userId, recordingData } = await request.json();

    if (userId !== user.id) {
      return NextResponse.json(
        { error: 'Cannot save recordings for other users' },
        { status: 403 }
      );
    }

    // Initialize user recordings if not exists
    if (!recordings.has(userId)) {
      recordings.set(userId, []);
    }

    // Add recording
    const userRecordings = recordings.get(userId)!;
    userRecordings.push({
      userId,
      callId: recordingData.callId,
      recordingData,
      savedAt: new Date().toISOString(),
    });

    // Keep only last 50 recordings per user
    if (userRecordings.length > 50) {
      userRecordings.shift();
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Recording saved successfully',
        recordingId: userRecordings.length - 1,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error saving recording:', error);
    return NextResponse.json(
      { error: 'Failed to save recording' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await currentUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get user's recordings
    const userRecordings = recordings.get(user.id) || [];

    return NextResponse.json(
      {
        success: true,
        recordings: userRecordings,
        totalCount: userRecordings.length,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching recordings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch recordings' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await currentUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { recordingId } = await request.json();

    const userRecordings = recordings.get(user.id);
    if (!userRecordings || !userRecordings[recordingId]) {
      return NextResponse.json(
        { error: 'Recording not found' },
        { status: 404 }
      );
    }

    userRecordings.splice(recordingId, 1);

    return NextResponse.json(
      { success: true, message: 'Recording deleted' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error deleting recording:', error);
    return NextResponse.json(
      { error: 'Failed to delete recording' },
      { status: 500 }
    );
  }
}
