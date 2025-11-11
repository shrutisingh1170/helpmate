import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card } from '../components/ui/card';
import { Alert } from '../components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Checkbox } from '../components/ui/checkbox';
import { Heart, UserPlus } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { User } from '../App';
import { getSupabaseClient } from '../utils/supabase/client';

const supabase = getSupabaseClient();

interface SignupPageProps {
  onSignupSuccess: (user: User, accessToken: string) => void;
}

export function SignupPage({ onSignupSuccess }: SignupPageProps) {
  const [userType, setUserType] = useState<'elder' | 'volunteer'>('volunteer');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    age: '',
    location: '',
    phone: '',
    helpNeeded: [] as string[],
    skills: [] as string[],
    availability: [] as string[],
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const helpTypes = ['Groceries', 'Transportation', 'Home Repair', 'Companionship', 'Technology Help', 'Medical Appointments'];
  const skillTypes = ['Groceries Shopping', 'Driving', 'Handyman', 'Companionship', 'Tech Support', 'Medical Assistance'];
  const availabilityOptions = ['Weekday Mornings', 'Weekday Afternoons', 'Weekday Evenings', 'Weekends'];

  const handleInputChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  const toggleArrayField = (field: 'helpNeeded' | 'skills' | 'availability', value: string) => {
    const currentArray = formData[field];
    if (currentArray.includes(value)) {
      setFormData({ ...formData, [field]: currentArray.filter(item => item !== value) });
    } else {
      setFormData({ ...formData, [field]: [...currentArray, value] });
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Create user account on server
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-1cb9f5de/signup`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
            userType,
            name: formData.name,
            age: formData.age ? parseInt(formData.age) : undefined,
            location: formData.location,
            phone: formData.phone,
            helpNeeded: userType === 'elder' ? formData.helpNeeded : undefined,
            skills: userType === 'volunteer' ? formData.skills : undefined,
            availability: userType === 'volunteer' ? formData.availability : undefined,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || 'Signup failed');
        setLoading(false);
        return;
      }

      // Now sign in
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });

      if (authError) {
        setError('Account created but login failed. Please try logging in.');
        setLoading(false);
        return;
      }

      if (data.session) {
        onSignupSuccess(result.user, data.session.access_token);
        navigate(userType === 'elder' ? '/dashboard/elder' : '/dashboard/volunteer');
      }
    } catch (err) {
      console.error('Signup error:', err);
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar user={null} />
      
      <main className="flex-1 bg-gradient-to-br from-purple-50 to-pink-50 py-12 px-4">
        <div className="container mx-auto max-w-2xl">
          <Card className="p-8">
            <div className="text-center mb-8">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-3 rounded-full w-fit mx-auto mb-4">
                <Heart className="w-8 h-8 text-white fill-white" />
              </div>
              <h2 className="mb-2">Join HelpMate</h2>
              <p className="text-gray-600">Create your account and start making a difference</p>
            </div>

            {error && (
              <Alert className="mb-4 bg-red-50 text-red-700 border-red-200">
                {error}
              </Alert>
            )}

            <Tabs value={userType} onValueChange={(value) => setUserType(value as 'elder' | 'volunteer')} className="mb-6">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="volunteer">Volunteer</TabsTrigger>
                <TabsTrigger value="elder">Elder</TabsTrigger>
              </TabsList>

              <TabsContent value="volunteer" className="mt-6">
                <form onSubmit={handleSignup} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">Full Name *</Label>
                      <Input
                        id="name"
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="age">Age</Label>
                      <Input
                        id="age"
                        type="number"
                        placeholder="25"
                        value={formData.age}
                        onChange={(e) => handleInputChange('age', e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="your.email@example.com"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="password">Password *</Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="At least 6 characters"
                      value={formData.password}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      required
                      minLength={6}
                    />
                  </div>

                  <div>
                    <Label htmlFor="location">Location *</Label>
                    <Input
                      id="location"
                      placeholder="City, State"
                      value={formData.location}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="(555) 123-4567"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                    />
                  </div>

                  <div>
                    <Label className="mb-3 block">Skills / Type of Help You Can Provide</Label>
                    <div className="grid md:grid-cols-2 gap-3">
                      {skillTypes.map((skill) => (
                        <div key={skill} className="flex items-center gap-2">
                          <Checkbox
                            id={`skill-${skill}`}
                            checked={formData.skills.includes(skill)}
                            onCheckedChange={() => toggleArrayField('skills', skill)}
                          />
                          <Label htmlFor={`skill-${skill}`} className="cursor-pointer">
                            {skill}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label className="mb-3 block">Availability</Label>
                    <div className="grid md:grid-cols-2 gap-3">
                      {availabilityOptions.map((option) => (
                        <div key={option} className="flex items-center gap-2">
                          <Checkbox
                            id={`avail-${option}`}
                            checked={formData.availability.includes(option)}
                            onCheckedChange={() => toggleArrayField('availability', option)}
                          />
                          <Label htmlFor={`avail-${option}`} className="cursor-pointer">
                            {option}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                    disabled={loading}
                  >
                    {loading ? 'Creating Account...' : (
                      <>
                        <UserPlus className="w-4 h-4 mr-2" />
                        Sign Up as Volunteer
                      </>
                    )}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="elder" className="mt-6">
                <form onSubmit={handleSignup} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="elder-name">Full Name *</Label>
                      <Input
                        id="elder-name"
                        placeholder="Jane Smith"
                        value={formData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="elder-age">Age</Label>
                      <Input
                        id="elder-age"
                        type="number"
                        placeholder="70"
                        value={formData.age}
                        onChange={(e) => handleInputChange('age', e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="elder-email">Email *</Label>
                    <Input
                      id="elder-email"
                      type="email"
                      placeholder="your.email@example.com"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="elder-password">Password *</Label>
                    <Input
                      id="elder-password"
                      type="password"
                      placeholder="At least 6 characters"
                      value={formData.password}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      required
                      minLength={6}
                    />
                  </div>

                  <div>
                    <Label htmlFor="elder-location">Address *</Label>
                    <Input
                      id="elder-location"
                      placeholder="123 Main St, City, State"
                      value={formData.location}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="elder-phone">Contact Number *</Label>
                    <Input
                      id="elder-phone"
                      type="tel"
                      placeholder="(555) 123-4567"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label className="mb-3 block">Type of Help Needed</Label>
                    <div className="grid md:grid-cols-2 gap-3">
                      {helpTypes.map((help) => (
                        <div key={help} className="flex items-center gap-2">
                          <Checkbox
                            id={`help-${help}`}
                            checked={formData.helpNeeded.includes(help)}
                            onCheckedChange={() => toggleArrayField('helpNeeded', help)}
                          />
                          <Label htmlFor={`help-${help}`} className="cursor-pointer">
                            {help}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                    disabled={loading}
                  >
                    {loading ? 'Creating Account...' : (
                      <>
                        <UserPlus className="w-4 h-4 mr-2" />
                        Sign Up as Elder
                      </>
                    )}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>

            <div className="mt-6 text-center text-gray-600 text-sm">
              Already have an account?{' '}
              <Link to="/login" className="text-purple-600 hover:text-purple-700">
                Login here
              </Link>
            </div>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}