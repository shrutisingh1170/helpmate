import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js';
import * as kv from './kv_store.tsx';

const app = new Hono();

// Middleware
app.use('*', cors());
app.use('*', logger(console.log));

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// Helper function to verify user authorization
async function verifyUser(authHeader: string | null) {
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }
  
  const accessToken = authHeader.split(' ')[1];
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  
  if (error || !user) {
    return null;
  }
  
  return user.id;
}

// Signup endpoint
app.post('/make-server-1cb9f5de/signup', async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, userType, name, age, location, phone, helpNeeded, skills, availability } = body;

    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm since email server not configured
    });

    if (authError) {
      console.error('Auth error during signup:', authError);
      return c.json({ error: authError.message }, 400);
    }

    // Store user profile in KV
    const userProfile = {
      id: authData.user.id,
      email,
      userType,
      name,
      age,
      location,
      phone,
      helpNeeded,
      skills,
      availability,
      points: 0,
      createdAt: new Date().toISOString(),
    };

    await kv.set(`user:${authData.user.id}`, userProfile);

    // Also add to users list
    const users = (await kv.get('users:list')) || [];
    users.push(authData.user.id);
    await kv.set('users:list', users);

    return c.json({ user: userProfile });
  } catch (error) {
    console.error('Signup error:', error);
    return c.json({ error: 'Signup failed' }, 500);
  }
});

// Get user profile
app.get('/make-server-1cb9f5de/user/:userId', async (c) => {
  try {
    const userId = c.req.param('userId');
    const authUserId = await verifyUser(c.req.header('Authorization'));

    if (!authUserId) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userProfile = await kv.get(`user:${userId}`);

    if (!userProfile) {
      return c.json({ error: 'User not found' }, 404);
    }

    return c.json(userProfile);
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return c.json({ error: 'Failed to fetch user' }, 500);
  }
});

// Create help request (Elder only)
app.post('/make-server-1cb9f5de/requests', async (c) => {
  try {
    const authUserId = await verifyUser(c.req.header('Authorization'));
    if (!authUserId) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const body = await c.req.json();
    const { title, description, category, location, preferredTime, elderId, elderName } = body;

    const requestId = crypto.randomUUID();
    const request = {
      id: requestId,
      title,
      description,
      category,
      location,
      preferredTime,
      elderId,
      elderName,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    await kv.set(`request:${requestId}`, request);

    // Add to pending requests list
    const pendingRequests = (await kv.get('requests:pending')) || [];
    pendingRequests.push(requestId);
    await kv.set('requests:pending', pendingRequests);

    // Add to elder's requests
    const elderRequests = (await kv.get(`requests:elder:${elderId}`)) || [];
    elderRequests.push(requestId);
    await kv.set(`requests:elder:${elderId}`, elderRequests);

    return c.json(request);
  } catch (error) {
    console.error('Error creating request:', error);
    return c.json({ error: 'Failed to create request' }, 500);
  }
});

// Get elder's requests
app.get('/make-server-1cb9f5de/requests/elder/:elderId', async (c) => {
  try {
    const authUserId = await verifyUser(c.req.header('Authorization'));
    if (!authUserId) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const elderId = c.req.param('elderId');
    const requestIds = (await kv.get(`requests:elder:${elderId}`)) || [];

    const requests = await Promise.all(
      requestIds.map(async (id: string) => await kv.get(`request:${id}`))
    );

    // Filter out null values and sort by date
    const validRequests = requests.filter(r => r !== null).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return c.json(validRequests);
  } catch (error) {
    console.error('Error fetching elder requests:', error);
    return c.json({ error: 'Failed to fetch requests' }, 500);
  }
});

// Get available requests (for volunteers)
app.get('/make-server-1cb9f5de/requests/available', async (c) => {
  try {
    const authUserId = await verifyUser(c.req.header('Authorization'));
    if (!authUserId) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const pendingRequestIds = (await kv.get('requests:pending')) || [];

    const requests = await Promise.all(
      pendingRequestIds.map(async (id: string) => {
        const request = await kv.get(`request:${id}`);
        if (request && request.status === 'pending') {
          // Get elder info
          const elder = await kv.get(`user:${request.elderId}`);
          return {
            ...request,
            elderPhone: elder?.phone,
          };
        }
        return null;
      })
    );

    const validRequests = requests.filter(r => r !== null).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return c.json(validRequests);
  } catch (error) {
    console.error('Error fetching available requests:', error);
    return c.json({ error: 'Failed to fetch requests' }, 500);
  }
});

// Accept request (Volunteer)
app.post('/make-server-1cb9f5de/requests/:requestId/accept', async (c) => {
  try {
    const authUserId = await verifyUser(c.req.header('Authorization'));
    if (!authUserId) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const requestId = c.req.param('requestId');
    const body = await c.req.json();
    const { volunteerId, volunteerName } = body;

    const request = await kv.get(`request:${requestId}`);
    if (!request) {
      return c.json({ error: 'Request not found' }, 404);
    }

    if (request.status !== 'pending') {
      return c.json({ error: 'Request already accepted' }, 400);
    }

    // Update request
    request.status = 'in-progress';
    request.volunteerId = volunteerId;
    request.volunteerName = volunteerName;
    request.acceptedAt = new Date().toISOString();

    await kv.set(`request:${requestId}`, request);

    // Remove from pending list
    const pendingRequests = (await kv.get('requests:pending')) || [];
    const updatedPending = pendingRequests.filter((id: string) => id !== requestId);
    await kv.set('requests:pending', updatedPending);

    // Add to volunteer's tasks
    const volunteerTasks = (await kv.get(`tasks:volunteer:${volunteerId}`)) || [];
    volunteerTasks.push(requestId);
    await kv.set(`tasks:volunteer:${volunteerId}`, volunteerTasks);

    // Get volunteer info
    const volunteer = await kv.get(`user:${volunteerId}`);

    return c.json({
      ...request,
      volunteerPhone: volunteer?.phone,
    });
  } catch (error) {
    console.error('Error accepting request:', error);
    return c.json({ error: 'Failed to accept request' }, 500);
  }
});

// Get volunteer's tasks
app.get('/make-server-1cb9f5de/tasks/volunteer/:volunteerId', async (c) => {
  try {
    const authUserId = await verifyUser(c.req.header('Authorization'));
    if (!authUserId) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const volunteerId = c.req.param('volunteerId');
    const taskIds = (await kv.get(`tasks:volunteer:${volunteerId}`)) || [];

    const tasks = await Promise.all(
      taskIds.map(async (id: string) => await kv.get(`request:${id}`))
    );

    const validTasks = tasks.filter(t => t !== null).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return c.json(validTasks);
  } catch (error) {
    console.error('Error fetching volunteer tasks:', error);
    return c.json({ error: 'Failed to fetch tasks' }, 500);
  }
});

// Get task details
app.get('/make-server-1cb9f5de/tasks/:taskId', async (c) => {
  try {
    const authUserId = await verifyUser(c.req.header('Authorization'));
    if (!authUserId) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const taskId = c.req.param('taskId');
    const task = await kv.get(`request:${taskId}`);

    if (!task) {
      return c.json({ error: 'Task not found' }, 404);
    }

    // Get elder and volunteer info
    const elder = await kv.get(`user:${task.elderId}`);
    let volunteer = null;
    if (task.volunteerId) {
      volunteer = await kv.get(`user:${task.volunteerId}`);
    }

    return c.json({
      ...task,
      elderPhone: elder?.phone,
      volunteerPhone: volunteer?.phone,
    });
  } catch (error) {
    console.error('Error fetching task details:', error);
    return c.json({ error: 'Failed to fetch task' }, 500);
  }
});

// Complete task (Volunteer)
app.post('/make-server-1cb9f5de/tasks/:taskId/complete', async (c) => {
  try {
    const authUserId = await verifyUser(c.req.header('Authorization'));
    if (!authUserId) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const taskId = c.req.param('taskId');
    const task = await kv.get(`request:${taskId}`);

    if (!task) {
      return c.json({ error: 'Task not found' }, 404);
    }

    if (task.status !== 'in-progress') {
      return c.json({ error: 'Task is not in progress' }, 400);
    }

    // Update task
    task.status = 'completed';
    task.completedAt = new Date().toISOString();
    await kv.set(`request:${taskId}`, task);

    // Award points to volunteer
    const volunteer = await kv.get(`user:${task.volunteerId}`);
    if (volunteer) {
      volunteer.points = (volunteer.points || 0) + 10;
      await kv.set(`user:${task.volunteerId}`, volunteer);
    }

    return c.json(task);
  } catch (error) {
    console.error('Error completing task:', error);
    return c.json({ error: 'Failed to complete task' }, 500);
  }
});

// Get leaderboard
app.get('/make-server-1cb9f5de/leaderboard', async (c) => {
  try {
    const authUserId = await verifyUser(c.req.header('Authorization'));
    if (!authUserId) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userIds = (await kv.get('users:list')) || [];

    const users = await Promise.all(
      userIds.map(async (id: string) => await kv.get(`user:${id}`))
    );

    // Filter volunteers and sort by points
    const volunteers = users
      .filter(u => u && u.userType === 'volunteer')
      .map(u => {
        // Count completed tasks
        const tasks = [];
        return {
          id: u.id,
          name: u.name,
          points: u.points || 0,
          tasksCompleted: tasks.length,
        };
      })
      .sort((a, b) => b.points - a.points);

    return c.json(volunteers);
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return c.json({ error: 'Failed to fetch leaderboard' }, 500);
  }
});

// Health check
app.get('/make-server-1cb9f5de/health', (c) => {
  return c.json({ status: 'ok' });
});

Deno.serve(app.fetch);
