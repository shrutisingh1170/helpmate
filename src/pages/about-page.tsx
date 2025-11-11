import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { User } from '../App';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Heart, Users, Target, Mail, Phone, MapPin, Send } from 'lucide-react';
import { useState } from 'react';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

interface AboutPageProps {
  user: User | null;
  onLogout: () => void;
}

export function AboutPage({ user, onLogout }: AboutPageProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would send to a backend
    setSubmitted(true);
    setFormData({ name: '', email: '', subject: '', message: '' });
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar user={user} onLogout={onLogout} />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-purple-50 to-pink-50 py-20">
          <div className="container mx-auto px-4 text-center">
            <div className="max-w-3xl mx-auto">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-4 rounded-full w-fit mx-auto mb-6">
                <Heart className="w-12 h-12 text-white fill-white" />
              </div>
              <h1 className="text-gray-900 mb-6">About HelpMate</h1>
              <p className="text-gray-600 text-lg">
                We're on a mission to build stronger, more connected communities by making it easy for volunteers 
                to help elders in need. Every small act of kindness creates ripples of positive change.
              </p>
            </div>
          </div>
        </section>

        {/* Mission Section */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
              <div>
                <h2 className="mb-6">Our Mission</h2>
                <p className="text-gray-600 mb-4">
                  HelpMate was created with a simple yet powerful vision: to ensure that no elder in our community 
                  feels alone or helpless when facing everyday challenges.
                </p>
                <p className="text-gray-600 mb-4">
                  We believe that communities thrive when neighbors help neighbors. By connecting volunteers with 
                  elders who need assistance, we're not just solving immediate problems—we're building lasting 
                  relationships and strengthening the fabric of our society.
                </p>
                <p className="text-gray-600">
                  Whether it's help with groceries, technology, transportation, or just companionship, every 
                  interaction through HelpMate makes our community a little bit better.
                </p>
              </div>
              <div>
                <ImageWithFallback 
                  src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=800&h=600&fit=crop"
                  alt="Community helping"
                  className="rounded-2xl shadow-lg"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Values Section */}
        <section className="py-20 bg-gradient-to-br from-purple-50 to-pink-50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-gray-900 mb-4">Our Core Values</h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                These principles guide everything we do at HelpMate
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              <Card className="p-8 text-center hover:shadow-xl transition-shadow">
                <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Heart className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="mb-3">Compassion</h3>
                <p className="text-gray-600">
                  We lead with empathy and kindness in every interaction, treating everyone with dignity and respect.
                </p>
              </Card>

              <Card className="p-8 text-center hover:shadow-xl transition-shadow">
                <div className="bg-pink-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="w-8 h-8 text-pink-600" />
                </div>
                <h3 className="mb-3">Community</h3>
                <p className="text-gray-600">
                  We believe in the power of people coming together to support one another and build connections.
                </p>
              </Card>

              <Card className="p-8 text-center hover:shadow-xl transition-shadow">
                <div className="bg-yellow-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Target className="w-8 h-8 text-yellow-600" />
                </div>
                <h3 className="mb-3">Impact</h3>
                <p className="text-gray-600">
                  We're committed to creating meaningful, measurable change in the lives of elders and volunteers alike.
                </p>
              </Card>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 bg-gradient-to-r from-purple-600 to-pink-600 text-white">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-4 gap-8 text-center max-w-5xl mx-auto">
              <div>
                <div className="mb-2">2,500+</div>
                <p className="opacity-90">Active Volunteers</p>
              </div>
              <div>
                <div className="mb-2">5,000+</div>
                <p className="opacity-90">Tasks Completed</p>
              </div>
              <div>
                <div className="mb-2">50+</div>
                <p className="opacity-90">Communities Served</p>
              </div>
              <div>
                <div className="mb-2">10,000+</div>
                <p className="opacity-90">Lives Touched</p>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4 max-w-6xl">
            <div className="grid md:grid-cols-2 gap-12">
              {/* Contact Info */}
              <div>
                <h2 className="mb-6">Get In Touch</h2>
                <p className="text-gray-600 mb-8">
                  Have questions, suggestions, or want to partner with us? We'd love to hear from you!
                </p>

                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="bg-purple-100 p-3 rounded-lg">
                      <Mail className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <h4 className="mb-1">Email</h4>
                      <p className="text-gray-600">support@helpmate.org</p>
                      <p className="text-gray-600">partnerships@helpmate.org</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="bg-pink-100 p-3 rounded-lg">
                      <Phone className="w-6 h-6 text-pink-600" />
                    </div>
                    <div>
                      <h4 className="mb-1">Phone</h4>
                      <p className="text-gray-600">1-800-HELPMATE</p>
                      <p className="text-gray-600 text-sm">(Mon-Fri, 9am-5pm EST)</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="bg-yellow-100 p-3 rounded-lg">
                      <MapPin className="w-6 h-6 text-yellow-600" />
                    </div>
                    <div>
                      <h4 className="mb-1">Address</h4>
                      <p className="text-gray-600">123 Community Drive</p>
                      <p className="text-gray-600">Helping City, HC 12345</p>
                      <p className="text-gray-600">United States</p>
                    </div>
                  </div>
                </div>

                {/* Map Placeholder */}
                <div className="mt-8 bg-gray-100 rounded-lg p-8 text-center">
                  <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">Interactive map would be displayed here</p>
                </div>
              </div>

              {/* Contact Form */}
              <Card className="p-8">
                <h3 className="mb-6">Send Us a Message</h3>

                {submitted && (
                  <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 text-green-700">
                    Thank you for your message! We'll get back to you soon.
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Name *</Label>
                    <Input
                      id="name"
                      placeholder="Your name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="your.email@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="subject">Subject *</Label>
                    <Input
                      id="subject"
                      placeholder="What is this about?"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="message">Message *</Label>
                    <Textarea
                      id="message"
                      placeholder="Tell us more..."
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      required
                      rows={5}
                    />
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Send Message
                  </Button>
                </form>
              </Card>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
