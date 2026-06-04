import neo4j, { Driver, Session } from 'neo4j-driver';

let driver: Driver | null = null;

export const getDriver = (): Driver => {
  if (!driver) {
    const uri = process.env.NEO4J_URI || 'bolt://localhost:7687';
    const user = process.env.NEO4J_USER || 'neo4j';
    const password = process.env.NEO4J_PASSWORD || 'marketsense123';
    
    driver = neo4j.driver(uri, neo4j.auth.basic(user, password));
  }
  
  return driver;
};

export const getSession = (): Session => {
  return getDriver().session();
};

export const closeDriver = async (): Promise<void> => {
  if (driver) {
    await driver.close();
    driver = null;
  }
};

// Health check function
export const testConnection = async (): Promise<boolean> => {
  const session = getSession();
  try {
    await session.run('RETURN 1');
    return true;
  } catch (error) {
    console.error('Neo4j connection test failed:', error);
    return false;
  } finally {
    await session.close();
  }
};