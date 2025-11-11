import { Link } from 'react-router-dom';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { User } from '../App';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Heart, Users, MapPin, Award, ArrowRight, UserPlus, HandHeart, CheckCircle } from 'lucide-react';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

interface HomePageProps {
  user: User | null;
  onLogout: () => void;
}

export function HomePage({ user, onLogout }: HomePageProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar user={user} onLogout={onLogout} />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-purple-50 via-pink-50 to-yellow-50 py-20">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h1 className="text-purple-700 mb-6">
                  Small acts of kindness make big changes
                </h1>
                <p className="text-gray-600 mb-8 text-lg">
                  Join our community where neighbors help neighbors. Whether you need assistance or want to volunteer, HelpMate connects you with caring people nearby.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Link to="/signup">
                    <Button size="lg" className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                      <UserPlus className="w-5 h-5 mr-2" />
                      Join as Volunteer
                    </Button>
                  </Link>
                  <Link to="/signup">
                    <Button size="lg" variant="outline" className="border-purple-600 text-purple-600 hover:bg-purple-50">
                      <HandHeart className="w-5 h-5 mr-2" />
                      Request Help
                    </Button>
                  </Link>
                </div>
              </div>
              <div className="relative">
                <ImageWithFallback 
                  src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800&h=600&fit=crop"
                  alt="Volunteers helping elderly"
                  className="rounded-2xl shadow-2xl"
                />
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-gray-900 mb-4">How It Works</h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Getting started is easy. Follow these simple steps to join our caring community.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              <Card className="p-6 text-center hover:shadow-lg transition-shadow">
                <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <UserPlus className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="mb-3">1. Register</h3>
                <p className="text-gray-600">
                  Sign up as an Elder or Volunteer. Create your profile with your information and preferences.
                </p>
              </Card>

              <Card className="p-6 text-center hover:shadow-lg transition-shadow">
                <div className="bg-pink-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MapPin className="w-8 h-8 text-pink-600" />
                </div>
                <h3 className="mb-3">2. Connect</h3>
                <p className="text-gray-600">
                  Find nearby help requests or post your own. Our smart matching connects the right people.
                </p>
              </Card>

              <Card className="p-6 text-center hover:shadow-lg transition-shadow">
                <div className="bg-yellow-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-yellow-600" />
                </div>
                <h3 className="mb-3">3. Help or Get Help</h3>
                <p className="text-gray-600">
                  Complete tasks, build connections, and earn points. Together we make our community stronger.
                </p>
              </Card>
            </div>
          </div>
        </section>

        {/* Why HelpMate */}
        <section className="py-20 bg-gradient-to-br from-purple-50 to-pink-50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-gray-900 mb-4">Why HelpMate?</h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                We believe in the power of community and the impact of small acts of kindness.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
              <div className="text-center">
                <div className="bg-white p-6 rounded-xl shadow-md h-full">
                  <Heart className="w-12 h-12 text-purple-600 mx-auto mb-4" />
                  <h4 className="mb-2">Community Care</h4>
                  <p className="text-gray-600 text-sm">
                    Building stronger neighborhoods through mutual support
                  </p>
                </div>
              </div>

              <div className="text-center">
                <div className="bg-white p-6 rounded-xl shadow-md h-full">
                  <Users className="w-12 h-12 text-pink-600 mx-auto mb-4" />
                  <h4 className="mb-2">Safe & Verified</h4>
                  <p className="text-gray-600 text-sm">
                    All volunteers are verified for your peace of mind
                  </p>
                </div>
              </div>

              <div className="text-center">
                <div className="bg-white p-6 rounded-xl shadow-md h-full">
                  <MapPin className="w-12 h-12 text-yellow-600 mx-auto mb-4" />
                  <h4 className="mb-2">Local Focus</h4>
                  <p className="text-gray-600 text-sm">
                    Connect with helpers right in your neighborhood
                  </p>
                </div>
              </div>

              <div className="text-center">
                <div className="bg-white p-6 rounded-xl shadow-md h-full">
                  <Award className="w-12 h-12 text-green-600 mx-auto mb-4" />
                  <h4 className="mb-2">Recognition</h4>
                  <p className="text-gray-600 text-sm">
                    Earn points and badges for your contributions
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-r from-purple-600 to-pink-600 text-white">
          <div className="container mx-auto px-4 text-center">
            <h2 className="mb-6">Ready to Make a Difference?</h2>
            <p className="text-lg mb-8 max-w-2xl mx-auto opacity-90">
              Join thousands of volunteers and elders who are building a more caring community, one small act of kindness at a time.
            </p>
            <Link to="/signup">
              <Button size="lg" className="bg-white text-purple-600 hover:bg-gray-100">
                Get Started Today
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-purple-600 mb-2">2,500+</div>
                <p className="text-gray-600">Active Volunteers</p>
              </div>
              <div>
                <div className="text-pink-600 mb-2">5,000+</div>
                <p className="text-gray-600">Tasks Completed</p>
              </div>
              <div>
                <div className="text-yellow-600 mb-2">50+</div>
                <p className="text-gray-600">Communities</p>
              </div>
              <div>
                <div className="text-green-600 mb-2">98%</div>
                <p className="text-gray-600">Satisfaction Rate</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
