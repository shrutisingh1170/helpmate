import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { User } from '../App';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Progress } from '../components/ui/progress';
import { MapPin, Filter, Search, Clock, User as UserIcon, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';
import { projectId } from '../utils/supabase/info';

interface AllRequestsPageProps {
  user: User;
  accessToken: string;
  onLogout: () => void;
}

interface Request {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  elderName: string;
  elderId: string;
  createdAt: string;
  preferredTime?: string;
  status: string;
  volunteerId?: string;
  volunteerName?: string;
  acceptedAt?: string;
  completedAt?: string;
}

export function AllRequestsPage({ user, accessToken, onLogout }: AllRequestsPageProps) {
  const [availableRequests, setAvailableRequests] = useState<Request[]>([]);
  const [myTasks, setMyTasks] = useState<Request[]>([]);
  const [filteredAvailable, setFilteredAvailable] = useState<Request[]>([]);
  const [filteredMyTasks, setFilteredMyTasks] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeTab, setActiveTab] = useState('available');
  const navigate = useNavigate();

  const categories = ['all', 'Groceries', 'Transportation', 'Home Repair', 'Companionship', 'Technology Help', 'Medical Appointments', 'Other'];

  useEffect(() => {
    fetchAllData();
  }, []);

  useEffect(() => {
    filterRequests();
  }, [availableRequests, myTasks, searchTerm, selectedCategory]);

  const fetchAllData = async () => {
    setLoading(true);
    await Promise.all([
      fetchAvailableRequests(),
      fetchMyTasks()
    ]);
    setLoading(false);
  };

  const fetchAvailableRequests = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-1cb9f5de/requests/available`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setAvailableRequests(data);
      }
    } catch (error) {
      console.error('Error fetching available requests:', error);
    }
  };

  const fetchMyTasks = async () => {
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
        setMyTasks(data);
      }
    } catch (error) {
      console.error('Error fetching my tasks:', error);
    }
  };

  const filterRequests = () => {
    const filterList = (list: Request[]) => {
      let filtered = list;

      if (selectedCategory !== 'all') {
        filtered = filtered.filter(req => req.category === selectedCategory);
      }

      if (searchTerm) {
        filtered = filtered.filter(req => 
          req.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          req.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          req.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
          req.elderName.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      return filtered;
    };

    setFilteredAvailable(filterList(availableRequests));
    setFilteredMyTasks(filterList(myTasks));
  };

  const handleAcceptRequest = async (requestId: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-1cb9f5de/requests/${requestId}/accept`,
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
        // Refresh data
        await fetchAllData();
        // Switch to "My Tasks" tab to show the newly accepted task
        setActiveTab('my-tasks');
      }
    } catch (error) {
      console.error('Error accepting request:', error);
    }
  };

  const handleCompleteTask = async (taskId: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-1cb9f5de/tasks/${taskId}/complete`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        await fetchAllData();
      }
    } catch (error) {
      console.error('Error completing task:', error);
    }
  };

  const getProgressPercentage = (task: Request) => {
    if (task.status === 'completed') return 100;
    if (task.status === 'in-progress') {
      // Calculate based on time elapsed (simplified)
      if (task.acceptedAt) {
        const acceptedTime = new Date(task.acceptedAt).getTime();
        const now = new Date().getTime();
        const elapsed = now - acceptedTime;
        const hours = elapsed / (1000 * 60 * 60);
        // Assume average task takes 24 hours, so progress grows over time
        return Math.min(Math.floor((hours / 24) * 100), 90);
      }
      return 50;
    }
    return 0;
  };

  const renderRequestCard = (request: Request, isMyTask: boolean = false) => (
    <Card key={request.id} className="p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3>{request.title}</h3>
            <Badge variant="secondary" className={
              request.status === 'completed' ? 'bg-green-100 text-green-700' :
              request.status === 'in-progress' ? 'bg-blue-100 text-blue-700' :
              'bg-yellow-100 text-yellow-700'
            }>
              {request.status === 'completed' ? 'Completed' :
               request.status === 'in-progress' ? 'In Progress' : 'Available'}
            </Badge>
          </div>
          <Badge variant="outline" className="mb-3">{request.category}</Badge>
        </div>
      </div>

      <p className="text-gray-600 text-sm mb-4 line-clamp-2">
        {request.description}
      </p>

      <div className="space-y-2 mb-4 text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <UserIcon className="w-4 h-4" />
          <span>Requested by: {request.elderName}</span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4" />
          <span>{request.location}</span>
        </div>
        {request.preferredTime && (
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span>Preferred: {request.preferredTime}</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          <span>Posted: {new Date(request.createdAt).toLocaleDateString()}</span>
        </div>
      </div>

      {/* Progress Bar for My Tasks */}
      {isMyTask && request.status !== 'pending' && (
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">Progress</span>
            <span className="text-sm font-medium text-purple-600">{getProgressPercentage(request)}%</span>
          </div>
          <Progress value={getProgressPercentage(request)} className="h-2" />
          {request.status === 'in-progress' && request.acceptedAt && (
            <p className="text-xs text-gray-500 mt-1">
              Accepted {new Date(request.acceptedAt).toLocaleDateString()}
            </p>
          )}
        </div>
      )}

      {/* Status Messages */}
      {request.status === 'completed' && request.completedAt && (
        <div className="bg-green-50 border border-green-200 rounded-md p-3 mb-3">
          <div className="flex items-center gap-2 text-green-700 text-sm">
            <CheckCircle className="w-4 h-4" />
            <span>Completed on {new Date(request.completedAt).toLocaleDateString()}</span>
          </div>
        </div>
      )}

      {request.status === 'in-progress' && isMyTask && (
        <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-3">
          <div className="flex items-center gap-2 text-blue-700 text-sm">
            <AlertCircle className="w-4 h-4" />
            <span>You're currently helping with this request</span>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2">
        <Link to={`/task/${request.id}`} className="flex-1">
          <Button variant="outline" size="sm" className="w-full">
            View Details
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
        
        {!isMyTask && request.status === 'pending' && (
          <Button 
            size="sm" 
            className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            onClick={() => handleAcceptRequest(request.id)}
          >
            Accept & Help
          </Button>
        )}

        {isMyTask && request.status === 'in-progress' && (
          <Button 
            size="sm" 
            className="flex-1 bg-green-600 hover:bg-green-700"
            onClick={() => handleCompleteTask(request.id)}
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Mark Complete
          </Button>
        )}
      </div>
    </Card>
  );

  const inProgressCount = myTasks.filter(t => t.status === 'in-progress').length;
  const completedCount = myTasks.filter(t => t.status === 'completed').length;

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar user={user} onLogout={onLogout} />
      
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-gray-900 mb-2">All Help Requests</h1>
            <p className="text-gray-600">Browse all problems posted by community members and track your progress</p>
          </div>

          {/* Stats */}
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm mb-1">Available to Help</p>
                  <div className="text-yellow-600">{availableRequests.length}</div>
                </div>
                <AlertCircle className="w-8 h-8 text-yellow-600" />
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm mb-1">In Progress</p>
                  <div className="text-blue-600">{inProgressCount}</div>
                </div>
                <Clock className="w-8 h-8 text-blue-600" />
              </div>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-purple-500 to-pink-500 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <p className="opacity-90 text-sm mb-1">Completed</p>
                  <div>{completedCount}</div>
                </div>
                <CheckCircle className="w-8 h-8" />
              </div>
            </Card>
          </div>

          {/* Filters */}
          <Card className="p-6 mb-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search by title, description, location, or person..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <select
                    className="w-full h-10 pl-10 pr-3 rounded-md border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat === 'all' ? 'All Categories' : cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </Card>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="available">
                Available Requests ({filteredAvailable.length})
              </TabsTrigger>
              <TabsTrigger value="my-tasks">
                My Tasks ({filteredMyTasks.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="available">
              {loading ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading requests...</p>
                </div>
              ) : filteredAvailable.length === 0 ? (
                <Card className="p-12 text-center">
                  <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="mb-2">No Available Requests</h3>
                  <p className="text-gray-600">
                    {searchTerm || selectedCategory !== 'all' 
                      ? 'No requests match your search criteria' 
                      : 'There are no available help requests at the moment'}
                  </p>
                </Card>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredAvailable.map((request) => renderRequestCard(request, false))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="my-tasks">
              {loading ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading your tasks...</p>
                </div>
              ) : filteredMyTasks.length === 0 ? (
                <Card className="p-12 text-center">
                  <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <AlertCircle className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="mb-2">No Tasks Yet</h3>
                  <p className="text-gray-600 mb-4">
                    {searchTerm || selectedCategory !== 'all' 
                      ? 'No tasks match your search criteria' 
                      : "You haven't accepted any tasks yet. Browse available requests to start helping!"}
                  </p>
                  {!searchTerm && selectedCategory === 'all' && (
                    <Button 
                      onClick={() => setActiveTab('available')}
                      className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                    >
                      Browse Available Requests
                    </Button>
                  )}
                </Card>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredMyTasks.map((task) => renderRequestCard(task, true))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  );
}
