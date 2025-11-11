import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { User } from '../App';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Award, CheckCircle, Clock, MapPin, Search, TrendingUp } from 'lucide-react';
import { projectId } from '../utils/supabase/info';

interface VolunteerDashboardProps {
  user: User;
  accessToken: string;
  onLogout: () => void;
}

interface Task {
  id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  elderName: string;
  location: string;
  createdAt: string;
}

export function VolunteerDashboard({ user, accessToken, onLogout }: VolunteerDashboardProps) {
  const [acceptedTasks, setAcceptedTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAcceptedTasks();
  }, []);

  const fetchAcceptedTasks = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-1cb9f5de/tasks/volunteer/${user.id}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setAcceptedTasks(data);
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const activeTasksCount = acceptedTasks.filter(t => t.status === 'in-progress').length;
  const completedTasksCount = acceptedTasks.filter(t => t.status === 'completed').length;
  const points = user.points || 0;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar user={user} onLogout={onLogout} />
      
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-gray-900 mb-2">Welcome, {user.name}!</h1>
            <p className="text-gray-600">Thank you for making a difference in your community</p>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-4 gap-4 mb-8">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600 text-sm">Active Tasks</span>
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-blue-600">{activeTasksCount}</div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600 text-sm">Completed</span>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div className="text-green-600">{completedTasksCount}</div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600 text-sm">Total Points</span>
                <Award className="w-5 h-5 text-purple-600" />
              </div>
              <div className="text-purple-600">{points}</div>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-purple-500 to-pink-500 text-white">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm opacity-90">Impact</span>
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>{completedTasksCount} elders helped</div>
            </Card>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Quick Actions */}
            <div className="lg:col-span-1">
              <Card className="p-6 mb-6">
                <h3 className="mb-4">Quick Actions</h3>
                
                <div className="space-y-3">
                  <Link to="/all-requests">
                    <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                      <Search className="w-4 h-4 mr-2" />
                      Browse All Requests
                    </Button>
                  </Link>

                  <Link to="/nearby-requests">
                    <Button variant="outline" className="w-full">
                      <Search className="w-4 h-4 mr-2" />
                      Nearby Requests Map
                    </Button>
                  </Link>

                  <Link to="/progress">
                    <Button variant="outline" className="w-full">
                      <Award className="w-4 h-4 mr-2" />
                      View Progress & Leaderboard
                    </Button>
                  </Link>
                </div>
              </Card>

              {/* Profile Summary */}
              <Card className="p-6 sticky top-24">
                <h3 className="mb-4">My Skills</h3>
                
                <div className="flex flex-wrap gap-2 mb-4">
                  {user.skills && user.skills.length > 0 ? (
                    user.skills.map((skill) => (
                      <Badge key={skill} variant="secondary" className="bg-purple-100 text-purple-700">
                        {skill}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-gray-500 text-sm">No skills added</p>
                  )}
                </div>

                {user.availability && user.availability.length > 0 && (
                  <>
                    <h4 className="mb-2 text-sm">Availability</h4>
                    <div className="flex flex-wrap gap-2">
                      {user.availability.map((slot) => (
                        <Badge key={slot} variant="outline" className="text-xs">
                          {slot}
                        </Badge>
                      ))}
                    </div>
                  </>
                )}
              </Card>
            </div>

            {/* My Tasks */}
            <div className="lg:col-span-2">
              <Card className="p-6">
                <h2 className="mb-6">My Accepted Tasks</h2>

                {loading ? (
                  <div className="text-center py-8 text-gray-500">Loading...</div>
                ) : acceptedTasks.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Search className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-600 mb-4">You haven't accepted any tasks yet</p>
                    <Link to="/nearby-requests">
                      <Button variant="outline">Browse Nearby Requests</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {acceptedTasks.map((task) => (
                      <div key={task.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4>{task.title}</h4>
                              <Badge variant="secondary" className={
                                task.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                              }>
                                {task.status === 'completed' ? 'Completed' : 'In Progress'}
                              </Badge>
                            </div>
                            <p className="text-gray-600 text-sm mb-2">{task.description}</p>
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <Badge variant="outline">{task.category}</Badge>
                              <div className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                <span>{task.location}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="bg-purple-50 rounded-md p-3 mb-3">
                          <p className="text-sm text-purple-700">
                            Helping: <span>{task.elderName}</span>
                          </p>
                        </div>

                        <Link to={`/task/${task.id}`}>
                          <Button variant="outline" size="sm" className="w-full">
                            View Task Details
                          </Button>
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}