import { NextRequest, NextResponse } from 'next/server';
import { getGraphData, testConnection } from '@/lib/neo4j';

// GET /api/graph - Get all graph data
export async function GET() {
  try {
    // Test connection first
    const isConnected = await testConnection();
    if (!isConnected) {
      return NextResponse.json(
        { error: 'Failed to connect to Neo4j database' },
        { status: 503 }
      );
    }

    const graphData = await getGraphData();
    return NextResponse.json(graphData);
  } catch (error) {
    console.error('Error fetching graph data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch graph data' },
      { status: 500 }
    );
  }
}