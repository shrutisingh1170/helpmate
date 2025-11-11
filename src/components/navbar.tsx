import { Link } from 'react-router-dom';
import { Heart, Menu, X } from 'lucide-react';
import { Button } from './ui/button';
import { User } from '../App';
import { useState } from 'react';

interface NavbarProps {
  user: User | null;
  onLogout?: () => void;
}

export function Navbar({ user, onLogout }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-2 rounded-lg">
              <Heart className="w-6 h-6 text-white fill-white" />
            </div>
            <span className="text-purple-700">HelpMate</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-gray-700 hover:text-purple-600 transition-colors">
              Home
            </Link>
            <Link to="/about" className="text-gray-700 hover:text-purple-600 transition-colors">
              About
            </Link>
            
            {user ? (
              <>
                <Link 
                  to={user.userType === 'elder' ? '/dashboard/elder' : '/dashboard/volunteer'} 
                  className="text-gray-700 hover:text-purple-600 transition-colors"
                >
                  Dashboard
                </Link>
                {user.userType === 'volunteer' && (
                  <>
                    <Link to="/all-requests" className="text-gray-700 hover:text-purple-600 transition-colors">
                      All Requests
                    </Link>
                    <Link to="/progress" className="text-gray-700 hover:text-purple-600 transition-colors">
                      Progress
                    </Link>
                  </>
                )}
                <span className="text-gray-600">Hello, {user.name}</span>
                <Button onClick={onLogout} variant="outline" size="sm">
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="outline" size="sm">Login</Button>
                </Link>
                <Link to="/signup">
                  <Button size="sm" className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <div className="flex flex-col gap-4">
              <Link to="/" className="text-gray-700" onClick={() => setMobileMenuOpen(false)}>
                Home
              </Link>
              <Link to="/about" className="text-gray-700" onClick={() => setMobileMenuOpen(false)}>
                About
              </Link>
              
              {user ? (
                <>
                  <Link 
                    to={user.userType === 'elder' ? '/dashboard/elder' : '/dashboard/volunteer'} 
                    className="text-gray-700"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Dashboard
                  </Link>
                  {user.userType === 'volunteer' && (
                    <>
                      <Link to="/all-requests" className="text-gray-700" onClick={() => setMobileMenuOpen(false)}>
                        All Requests
                      </Link>
                      <Link to="/progress" className="text-gray-700" onClick={() => setMobileMenuOpen(false)}>
                        Progress
                      </Link>
                    </>
                  )}
                  <Button onClick={() => { onLogout?.(); setMobileMenuOpen(false); }} variant="outline" size="sm">
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="outline" size="sm" className="w-full">Login</Button>
                  </Link>
                  <Link to="/signup" onClick={() => setMobileMenuOpen(false)}>
                    <Button size="sm" className="w-full bg-gradient-to-r from-purple-600 to-pink-600">
                      Sign Up
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}