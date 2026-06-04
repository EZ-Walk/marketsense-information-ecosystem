import { NextResponse } from 'next/server';
import { clearDatabase } from '@/lib/neo4j';

// DELETE /api/graph/clear - Clear entire database
export async function DELETE() {
  try {
    await clearDatabase();
    return NextResponse.json({ success: true, message: 'Database cleared' });
  } catch (error) {
    console.error('Error clearing database:', error);
    return NextResponse.json(
      { error: 'Failed to clear database' },
      { status: 500 }
    );
  }
}