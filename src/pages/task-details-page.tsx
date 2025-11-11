import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { User } from '../App';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Textarea } from '../components/ui/textarea';
import { ArrowLeft, MapPin, Clock, User as UserIcon, Phone, CheckCircle, MessageSquare } from 'lucide-react';
import { projectId } from '../utils/supabase/info';

interface TaskDetailsPageProps {
  user: User;
  accessToken: string;
  onLogout: () => void;
}

interface TaskDetails {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  location: string;
  preferredTime?: string;
  createdAt: string;
  elderId: string;
  elderName: string;
  elderPhone?: string;
  volunteerId?: string;
  volunteerName?: string;
  volunteerPhone?: string;
}

export function TaskDetailsPage({ user, accessToken, onLogout }: TaskDetailsPageProps) {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState<TaskDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchTaskDetails();
  }, [taskId]);

  const fetchTaskDetails = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-1cb9f5de/tasks/${taskId}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setTask(data);
      }
    } catch (error) {
      console.error('Error fetching task details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteTask = async () => {
    if (!task) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-1cb9f5de/tasks/${task.id}/complete`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        fetchTaskDetails();
      }
    } catch (error) {
      console.error('Error completing task:', error);
    }
  };

  const handleAcceptTask = async () => {
    if (!task) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-1cb9f5de/requests/${task.id}/accept`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            volunteerId: user.id,
            volunteerName: user.name,
          }),
        }
      );

      if (response.ok) {
        fetchTaskDetails();
      }
    } catch (error) {
      console.error('Error accepting task:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading task details...</p>
        </div>
      </div>
    );
  }

  if (!task) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar user={user} onLogout={onLogout} />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-600 mb-4">Task not found</p>
            <Button onClick={() => navigate(-1)}>Go Back</Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const isElder = user.userType === 'elder';
  const isVolunteer = user.userType === 'volunteer';
  const isTaskOwner = user.id === task.elderId;
  const isTaskAssignee = user.id === task.volunteerId;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar user={user} onLogout={onLogout} />
      
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          <Button 
            variant="ghost" 
            className="mb-6"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main Task Info */}
            <div className="lg:col-span-2">
              <Card className="p-8">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex-1">
                    <h1 className="mb-3">{task.title}</h1>
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                        {task.category}
                      </Badge>
                      <Badge variant="secondary" className={
                        task.status === 'completed' ? 'bg-green-100 text-green-700' :
                        task.status === 'in-progress' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'
                      }>
                        {task.status === 'completed' ? 'Completed' :
                         task.status === 'in-progress' ? 'In Progress' : 'Pending'}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="mb-2">Description</h3>
                    <p className="text-gray-600">{task.description}</p>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="mb-2 text-sm">Location</h4>
                      <div className="flex items-center gap-2 text-gray-600">
                        <MapPin className="w-4 h-4" />
                        <span>{task.location}</span>
                      </div>
                    </div>

                    {task.preferredTime && (
                      <div>
                        <h4 className="mb-2 text-sm">Preferred Time</h4>
                        <div className="flex items-center gap-2 text-gray-600">
                          <Clock className="w-4 h-4" />
                          <span>{task.preferredTime}</span>
                        </div>
                      </div>
                    )}

                    <div>
                      <h4 className="mb-2 text-sm">Posted On</h4>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>{new Date(task.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  {task.status === 'completed' && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-center gap-2 text-green-700">
                        <CheckCircle className="w-5 h-5" />
                        <span>This task has been completed!</span>
                      </div>
                    </div>
                  )}
                </div>
              </Card>

              {/* Chat Section */}
              {(isTaskOwner || isTaskAssignee) && task.status !== 'pending' && (
                <Card className="p-6 mt-6">
                  <h3 className="mb-4 flex items-center gap-2">
                    <MessageSquare className="w-5 h-5" />
                    Communication
                  </h3>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                    <p className="text-sm text-blue-700">
                      In a full implementation, this would be a real-time chat interface. 
                      For now, please use phone or email to communicate.
                    </p>
                  </div>
                  <Textarea
                    placeholder="Type your message here..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={3}
                  />
                  <Button className="mt-3 w-full" disabled>
                    Send Message (Demo)
                  </Button>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              {/* Elder Info */}
              <Card className="p-6 mb-6">
                <h3 className="mb-4">Requested By</h3>
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 w-12 h-12 rounded-full flex items-center justify-center text-white">
                    {task.elderName.charAt(0)}
                  </div>
                  <div>
                    <div>{task.elderName}</div>
                    <p className="text-gray-600 text-sm">Elder</p>
                  </div>
                </div>
                {(isVolunteer && task.status !== 'pending') && task.elderPhone && (
                  <div className="bg-gray-50 rounded-md p-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Phone className="w-4 h-4" />
                      <span>{task.elderPhone}</span>
                    </div>
                  </div>
                )}
              </Card>

              {/* Volunteer Info */}
              {task.volunteerName && (
                <Card className="p-6 mb-6">
                  <h3 className="mb-4">Volunteer</h3>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-gradient-to-r from-blue-500 to-green-500 w-12 h-12 rounded-full flex items-center justify-center text-white">
                      {task.volunteerName.charAt(0)}
                    </div>
                    <div>
                      <div>{task.volunteerName}</div>
                      <p className="text-gray-600 text-sm">Volunteer</p>
                    </div>
                  </div>
                  {isElder && task.volunteerPhone && (
                    <div className="bg-gray-50 rounded-md p-3">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Phone className="w-4 h-4" />
                        <span>{task.volunteerPhone}</span>
                      </div>
                    </div>
                  )}
                </Card>
              )}

              {/* Actions */}
              <Card className="p-6">
                <h3 className="mb-4">Actions</h3>
                <div className="space-y-3">
                  {isVolunteer && task.status === 'pending' && !isTaskAssignee && (
                    <Button 
                      className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                      onClick={handleAcceptTask}
                    >
                      Accept This Request
                    </Button>
                  )}

                  {isVolunteer && isTaskAssignee && task.status === 'in-progress' && (
                    <Button 
                      className="w-full bg-green-600 hover:bg-green-700"
                      onClick={handleCompleteTask}
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Mark as Completed
                    </Button>
                  )}

                  {task.status === 'completed' && isElder && (
                    <Button variant="outline" className="w-full">
                      Rate Volunteer
                    </Button>
                  )}
                </div>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
