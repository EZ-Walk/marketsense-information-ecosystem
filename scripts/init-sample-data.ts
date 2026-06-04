#!/usr/bin/env tsx

/**
 * Initialize sample data in Neo4j for testing
 * Run with: npx tsx scripts/init-sample-data.ts
 */

import { createNode, createRelationship, clearDatabase } from '../lib/neo4j';

async function initSampleData() {
  console.log('🗑️  Clearing existing data...');
  await clearDatabase();
  
  console.log('📊 Creating sample nodes...');
  
  // Create some sample nodes with different labels
  const boardId = await createNode(['Board', 'Trello'], {
    name: 'Sample Project Board',
    description: 'A sample board for testing',
    source: 'neo4j-test'
  });
  
  const listId = await createNode(['List', 'Trello'], {
    name: 'To Do',
    position: 1,
    source: 'neo4j-test'
  });
  
  const cardId = await createNode(['Card', 'Trello'], {
    name: 'Sample Card',
    description: 'A sample card for testing',
    source: 'neo4j-test'
  });
  
  const memberId = await createNode(['Member', 'Person'], {
    name: 'John Doe',
    email: 'john@example.com',
    source: 'neo4j-test'
  });
  
  console.log('🔗 Creating sample relationships...');
  
  // Create relationships
  await createRelationship(boardId, listId, 'CONTAINS', {});
  await createRelationship(listId, cardId, 'HAS_CARD', {});
  await createRelationship(memberId, cardId, 'ASSIGNED_TO', {});
  
  console.log('✅ Sample data initialized successfully!');
  console.log(`
📊 Created:
  - Board: ${boardId}
  - List: ${listId}  
  - Card: ${cardId}
  - Member: ${memberId}

🔗 Relationships:
  - Board CONTAINS List
  - List HAS_CARD Card
  - Member ASSIGNED_TO Card

🌐 Access Neo4j Browser: http://localhost:7474
📊 Test API: http://localhost:3000/api/graph
  `);
}

initSampleData().catch(console.error);