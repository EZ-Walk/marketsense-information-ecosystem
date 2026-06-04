import { NextRequest, NextResponse } from 'next/server';
import { getAllRelationships, createRelationship, deleteRelationship } from '@/lib/neo4j';

// GET /api/graph/relationships - Get all relationships
export async function GET() {
  try {
    const relationships = await getAllRelationships();
    return NextResponse.json(relationships);
  } catch (error) {
    console.error('Error fetching relationships:', error);
    return NextResponse.json(
      { error: 'Failed to fetch relationships' },
      { status: 500 }
    );
  }
}

// POST /api/graph/relationships - Create a new relationship
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { startNodeId, endNodeId, type, properties = {} } = body;

    if (!startNodeId || !endNodeId || !type) {
      return NextResponse.json(
        { error: 'startNodeId, endNodeId, and type are required' },
        { status: 400 }
      );
    }

    const relationshipId = await createRelationship(
      startNodeId,
      endNodeId,
      type,
      properties
    );
    
    return NextResponse.json({ relationshipId }, { status: 201 });
  } catch (error) {
    console.error('Error creating relationship:', error);
    return NextResponse.json(
      { error: 'Failed to create relationship' },
      { status: 500 }
    );
  }
}

// DELETE /api/graph/relationships - Delete a relationship
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const relationshipId = searchParams.get('id');

    if (!relationshipId) {
      return NextResponse.json(
        { error: 'Relationship ID is required' },
        { status: 400 }
      );
    }

    await deleteRelationship(relationshipId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting relationship:', error);
    return NextResponse.json(
      { error: 'Failed to delete relationship' },
      { status: 500 }
    );
  }
}