import { getSession } from './connection';
import { Node as ReactFlowNode, Edge as ReactFlowEdge } from 'reactflow';

export interface GraphNode {
  id: string;
  labels: string[];
  properties: Record<string, any>;
}

export interface GraphEdge {
  id: string;
  type: string;
  startNodeId: string;
  endNodeId: string;
  properties: Record<string, any>;
}

export interface GraphData {
  nodes: ReactFlowNode[];
  edges: ReactFlowEdge[];
}

// Get all nodes from Neo4j
export const getAllNodes = async (): Promise<GraphNode[]> => {
  const session = getSession();
  try {
    const result = await session.run(
      'MATCH (n) RETURN n, ID(n) as nodeId ORDER BY nodeId'
    );
    
    return result.records.map(record => {
      const node = record.get('n');
      const nodeId = record.get('nodeId').toNumber();
      
      return {
        id: nodeId.toString(),
        labels: node.labels,
        properties: node.properties
      };
    });
  } finally {
    await session.close();
  }
};

// Get all relationships from Neo4j
export const getAllRelationships = async (): Promise<GraphEdge[]> => {
  const session = getSession();
  try {
    const result = await session.run(
      'MATCH (n)-[r]->(m) RETURN r, ID(r) as relId, ID(n) as startId, ID(m) as endId ORDER BY relId'
    );
    
    return result.records.map(record => {
      const relationship = record.get('r');
      const relId = record.get('relId').toNumber();
      const startId = record.get('startId').toNumber();
      const endId = record.get('endId').toNumber();
      
      return {
        id: relId.toString(),
        type: relationship.type,
        startNodeId: startId.toString(),
        endNodeId: endId.toString(),
        properties: relationship.properties
      };
    });
  } finally {
    await session.close();
  }
};

// Get graph data formatted for ReactFlow
export const getGraphData = async (): Promise<GraphData> => {
  const [nodes, relationships] = await Promise.all([
    getAllNodes(),
    getAllRelationships()
  ]);
  
  // Convert to ReactFlow format
  const reactFlowNodes: ReactFlowNode[] = nodes.map(node => ({
    id: node.id,
    type: 'default',
    position: { x: Math.random() * 400, y: Math.random() * 400 }, // Random positioning for now
    data: {
      ...node.properties,
      labels: node.labels,
      nodeId: node.id
    }
  }));
  
  const reactFlowEdges: ReactFlowEdge[] = relationships.map(edge => ({
    id: edge.id,
    source: edge.startNodeId,
    target: edge.endNodeId,
    type: 'smoothstep',
    label: edge.type,
    data: edge.properties
  }));
  
  return {
    nodes: reactFlowNodes,
    edges: reactFlowEdges
  };
};

// Create a new node
export const createNode = async (labels: string[], properties: Record<string, any>): Promise<string> => {
  const session = getSession();
  try {
    const labelsString = labels.map(label => `:${label}`).join('');
    const result = await session.run(
      `CREATE (n${labelsString} $properties) RETURN ID(n) as nodeId`,
      { properties }
    );
    
    return result.records[0].get('nodeId').toString();
  } finally {
    await session.close();
  }
};

// Create a new relationship
export const createRelationship = async (
  startNodeId: string, 
  endNodeId: string, 
  type: string, 
  properties: Record<string, any> = {}
): Promise<string> => {
  const session = getSession();
  try {
    const result = await session.run(
      `MATCH (a), (b) 
       WHERE ID(a) = $startId AND ID(b) = $endId 
       CREATE (a)-[r:${type} $properties]->(b) 
       RETURN ID(r) as relId`,
      { 
        startId: parseInt(startNodeId), 
        endId: parseInt(endNodeId), 
        properties 
      }
    );
    
    return result.records[0].get('relId').toString();
  } finally {
    await session.close();
  }
};

// Delete a node and its relationships
export const deleteNode = async (nodeId: string): Promise<void> => {
  const session = getSession();
  try {
    await session.run(
      'MATCH (n) WHERE ID(n) = $nodeId DETACH DELETE n',
      { nodeId: parseInt(nodeId) }
    );
  } finally {
    await session.close();
  }
};

// Delete a relationship
export const deleteRelationship = async (relationshipId: string): Promise<void> => {
  const session = getSession();
  try {
    await session.run(
      'MATCH ()-[r]-() WHERE ID(r) = $relId DELETE r',
      { relId: parseInt(relationshipId) }
    );
  } finally {
    await session.close();
  }
};

// Clear entire database
export const clearDatabase = async (): Promise<void> => {
  const session = getSession();
  try {
    await session.run('MATCH (n) DETACH DELETE n');
  } finally {
    await session.close();
  }
};