import { NextRequest, NextResponse } from 'next/server';
import { getAllNodes, createNode, deleteNode } from '@/lib/neo4j';

// GET /api/graph/nodes - Get all nodes
export async function GET() {
  try {
    const nodes = await getAllNodes();
    return NextResponse.json(nodes);
  } catch (error) {
    console.error('Error fetching nodes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch nodes' },
      { status: 500 }
    );
  }
}

// POST /api/graph/nodes - Create a new node
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { labels = [], properties = {} } = body;

    if (!Array.isArray(labels) || labels.length === 0) {
      return NextResponse.json(
        { error: 'Labels array is required and must not be empty' },
        { status: 400 }
      );
    }

    const nodeId = await createNode(labels, properties);
    return NextResponse.json({ nodeId }, { status: 201 });
  } catch (error) {
    console.error('Error creating node:', error);
    return NextResponse.json(
      { error: 'Failed to create node' },
      { status: 500 }
    );
  }
}

// DELETE /api/graph/nodes - Delete a node
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const nodeId = searchParams.get('id');

    if (!nodeId) {
      return NextResponse.json(
        { error: 'Node ID is required' },
        { status: 400 }
      );
    }

    await deleteNode(nodeId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting node:', error);
    return NextResponse.json(
      { error: 'Failed to delete node' },
      { status: 500 }
    );
  }
}