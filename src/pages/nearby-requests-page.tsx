import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { User } from '../App';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { MapPin, Filter, Search, Clock, User as UserIcon } from 'lucide-react';
import { projectId } from '../utils/supabase/info';

interface NearbyRequestsPageProps {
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
}

export function NearbyRequestsPage({ user, accessToken, onLogout }: NearbyRequestsPageProps) {
  const [requests, setRequests] = useState<Request[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = ['all', 'Groceries', 'Transportation', 'Home Repair', 'Companionship', 'Technology Help', 'Medical Appointments', 'Other'];

  useEffect(() => {
    fetchNearbyRequests();
  }, []);

  useEffect(() => {
    filterRequests();
  }, [requests, searchTerm, selectedCategory]);

  const fetchNearbyRequests = async () => {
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
        setRequests(data);
      }
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterRequests = () => {
    let filtered = requests;

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(req => req.category === selectedCategory);
    }

    if (searchTerm) {
      filtered = filtered.filter(req => 
        req.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredRequests(filtered);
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
        // Refresh the list
        fetchNearbyRequests();
      }
    } catch (error) {
      console.error('Error accepting request:', error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar user={user} onLogout={onLogout} />
      
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="mb-8">
            <h1 className="text-gray-900 mb-2">Nearby Help Requests</h1>
            <p className="text-gray-600">Find people in your community who need your help</p>
          </div>

          {/* Filters */}
          <Card className="p-6 mb-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search by title, description, or location..."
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

          {/* Map Placeholder */}
          <Card className="p-6 mb-6 bg-gradient-to-br from-purple-100 to-pink-100">
            <div className="text-center py-12">
              <MapPin className="w-16 h-16 text-purple-600 mx-auto mb-4" />
              <h3 className="mb-2">Interactive Map View</h3>
              <p className="text-gray-600">
                Map view showing nearby requests would be displayed here using OpenStreetMap or Google Maps API
              </p>
            </div>
          </Card>

          {/* Requests List */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2>Available Requests ({filteredRequests.length})</h2>
            </div>

            {loading ? (
              <div className="text-center py-8 text-gray-500">Loading requests...</div>
            ) : filteredRequests.length === 0 ? (
              <Card className="p-12 text-center">
                <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-600">No requests found matching your criteria</p>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {filteredRequests.map((request) => (
                  <Card key={request.id} className="p-6 hover:shadow-lg transition-shadow">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="mb-2">{request.title}</h3>
                        <Badge variant="secondary" className="bg-purple-100 text-purple-700 mb-3">
                          {request.category}
                        </Badge>
                      </div>
                    </div>

                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {request.description}
                    </p>

                    <div className="space-y-2 mb-4 text-sm text-gray-500">
                      <div className="flex items-center gap-2">
                        <UserIcon className="w-4 h-4" />
                        <span>{request.elderName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span>{request.location}</span>
                      </div>
                      {request.preferredTime && (
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          <span>{request.preferredTime}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        <span>Posted {new Date(request.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Link to={`/task/${request.id}`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full">
                          View Details
                        </Button>
                      </Link>
                      <Button 
                        size="sm" 
                        className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                        onClick={() => handleAcceptRequest(request.id)}
                      >
                        Accept Request
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
