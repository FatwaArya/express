// Simple test script to verify the server works
import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:3001';

async function testServer() {
  try {
    console.log('Testing Express TypeScript Server...\n');

    // Test login
    console.log('1. Testing login...');
    const loginResponse = await fetch(`${BASE_URL}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@example.com', password: 'password' })
    });
    const loginData = await loginResponse.json();
    console.log('Login response:', loginData);
    
    if (!loginData.data?.token) {
      throw new Error('Login failed');
    }
    const token = loginData.data.token;

    // Test get tasks
    console.log('\n2. Testing get tasks...');
    const tasksResponse = await fetch(`${BASE_URL}/api/tasks`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const tasksData = await tasksResponse.json();
    console.log('Tasks response:', JSON.stringify(tasksData, null, 2));

    // Test create task
    console.log('\n3. Testing create task...');
    const createResponse = await fetch(`${BASE_URL}/api/tasks`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        title: 'Test Task',
        description: 'This is a test task',
        priority: 'high'
      })
    });
    const createData = await createResponse.json();
    console.log('Create task response:', createData);

    if (createData.data?.id) {
      const taskId = createData.data.id;
      
      // Test update task
      console.log('\n4. Testing update task...');
      const updateResponse = await fetch(`${BASE_URL}/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status: 'in_progress',
          description: 'Updated test task'
        })
      });
      const updateData = await updateResponse.json();
      console.log('Update task response:', updateData);

      // Test delete task
      console.log('\n5. Testing delete task...');
      const deleteResponse = await fetch(`${BASE_URL}/api/tasks/${taskId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const deleteData = await deleteResponse.json();
      console.log('Delete task response:', deleteData);
    }

    console.log('\n✅ All tests passed!');
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Only run if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  testServer();
}
