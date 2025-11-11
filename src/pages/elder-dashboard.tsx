import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { User } from '../App';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { Plus, Clock, CheckCircle, User as UserIcon, Phone, MapPin, Star } from 'lucide-react';
import { projectId } from '../utils/supabase/info';

interface ElderDashboardProps {
  user: User;
  accessToken: string;
  onLogout: () => void;
}

interface HelpRequest {
  id: string;
  title: string;
  description: string;
  category: string;
  status: 'pending' | 'in-progress' | 'completed';
  createdAt: string;
  volunteerId?: string;
  volunteerName?: string;
}

export function ElderDashboard({ user, accessToken, onLogout }: ElderDashboardProps) {
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-1cb9f5de/requests/elder/${user.id}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setRequests(data);
      }
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-700">Pending</Badge>;
      case 'in-progress':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-700">In Progress</Badge>;
      case 'completed':
        return <Badge variant="secondary" className="bg-green-100 text-green-700">Completed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const inProgressCount = requests.filter(r => r.status === 'in-progress').length;
  const completedCount = requests.filter(r => r.status === 'completed').length;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar user={user} onLogout={onLogout} />
      
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-gray-900 mb-2">Welcome back, {user.name}!</h1>
            <p className="text-gray-600">Manage your help requests and connect with volunteers</p>
          </div>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-4 gap-4 mb-8">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600 text-sm">Pending</span>
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
              <div className="text-yellow-600">{pendingCount}</div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600 text-sm">In Progress</span>
                <UserIcon className="w-5 h-5 text-blue-600" />
              </div>
              <div className="text-blue-600">{inProgressCount}</div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600 text-sm">Completed</span>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div className="text-green-600">{completedCount}</div>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-purple-500 to-pink-500 text-white">
              <div className="mb-2">
                <span className="text-sm opacity-90">Total Requests</span>
              </div>
              <div>{requests.length}</div>
            </Card>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Profile Card */}
            <div className="lg:col-span-1">
              <Card className="p-6 sticky top-24">
                <h3 className="mb-4">My Profile</h3>
                
                <div className="flex items-center gap-4 mb-6">
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 w-16 h-16 rounded-full flex items-center justify-center text-white text-xl">
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <div>{user.name}</div>
                    <p className="text-gray-600 text-sm">{user.email}</p>
                  </div>
                </div>

                <div className="space-y-3 text-sm">
                  {user.age && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <UserIcon className="w-4 h-4" />
                      <span>Age: {user.age}</span>
                    </div>
                  )}
                  {user.location && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <MapPin className="w-4 h-4" />
                      <span>{user.location}</span>
                    </div>
                  )}
                  {user.phone && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <Phone className="w-4 h-4" />
                      <span>{user.phone}</span>
                    </div>
                  )}
                </div>

                <Link to="/request-help" className="mt-6 block">
                  <Button className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Request New Help
                  </Button>
                </Link>
              </Card>
            </div>

            {/* Requests List */}
            <div className="lg:col-span-2">
              <Card className="p-6">
                <h2 className="mb-6">My Requests</h2>

                {loading ? (
                  <div className="text-center py-8 text-gray-500">Loading...</div>
                ) : requests.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Plus className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-600 mb-4">You haven't created any help requests yet</p>
                    <Link to="/request-help">
                      <Button variant="outline">Create Your First Request</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {requests.map((request) => (
                      <div key={request.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4>{request.title}</h4>
                              {getStatusBadge(request.status)}
                            </div>
                            <p className="text-gray-600 text-sm mb-2">{request.description}</p>
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <Badge variant="outline">{request.category}</Badge>
                              <span>{new Date(request.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>

                        {request.status === 'in-progress' && request.volunteerName && (
                          <div className="bg-blue-50 rounded-md p-3 mt-3">
                            <p className="text-sm text-blue-700">
                              <UserIcon className="w-4 h-4 inline mr-2" />
                              Being helped by: <span>{request.volunteerName}</span>
                            </p>
                          </div>
                        )}

                        {request.status === 'completed' && (
                          <div className="bg-green-50 rounded-md p-3 mt-3">
                            <div className="flex items-center justify-between">
                              <p className="text-sm text-green-700">
                                <CheckCircle className="w-4 h-4 inline mr-2" />
                                Task completed
                              </p>
                              <Button size="sm" variant="outline" className="text-xs">
                                <Star className="w-3 h-3 mr-1" />
                                Rate Volunteer
                              </Button>
                            </div>
                          </div>
                        )}

                        {request.status === 'pending' && (
                          <div className="mt-3">
                            <Progress value={33} className="h-2" />
                            <p className="text-xs text-gray-500 mt-1">Waiting for volunteer...</p>
                          </div>
                        )}

                        <Link to={`/task/${request.id}`}>
                          <Button variant="ghost" size="sm" className="mt-3 w-full">
                            View Details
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
