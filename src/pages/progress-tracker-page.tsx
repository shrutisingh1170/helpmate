import { useState, useEffect } from 'react';
import { Navbar } from '../components/navbar';
import { Footer } from '../components/footer';
import { User } from '../App';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { Award, Trophy, Medal, Star, TrendingUp, Download } from 'lucide-react';
import { Button } from '../components/ui/button';
import { projectId } from '../utils/supabase/info';

interface ProgressTrackerPageProps {
  user: User;
  accessToken: string;
  onLogout: () => void;
}

interface LeaderboardEntry {
  id: string;
  name: string;
  points: number;
  tasksCompleted: number;
}

export function ProgressTrackerPage({ user, accessToken, onLogout }: ProgressTrackerPageProps) {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-1cb9f5de/leaderboard`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setLeaderboard(data);
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const points = user.points || 0;
  const userRank = leaderboard.findIndex(entry => entry.id === user.id) + 1;
  const nextMilestone = Math.ceil(points / 50) * 50;
  const progressToNextMilestone = ((points % 50) / 50) * 100;

  const badges = [
    { name: 'First Help', icon: Star, earned: points >= 10, requirement: '10 points' },
    { name: 'Helper', icon: Medal, earned: points >= 50, requirement: '50 points' },
    { name: 'Super Helper', icon: Award, earned: points >= 100, requirement: '100 points' },
    { name: 'Hero', icon: Trophy, earned: points >= 200, requirement: '200 points' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar user={user} onLogout={onLogout} />
      
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="mb-8">
            <h1 className="text-gray-900 mb-2">Your Progress & Impact</h1>
            <p className="text-gray-600">Track your contributions and see how you compare with other volunteers</p>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Stats Section */}
            <div className="lg:col-span-2 space-y-6">
              {/* Points Overview */}
              <Card className="p-6 bg-gradient-to-br from-purple-500 to-pink-500 text-white">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="opacity-90 mb-1">Total Points</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl">{points}</span>
                      <Award className="w-6 h-6" />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="opacity-90 mb-1">Your Rank</p>
                    <div className="text-3xl">
                      {userRank > 0 ? `#${userRank}` : '-'}
                    </div>
                  </div>
                </div>
                <div className="bg-white/20 rounded-full h-2 mb-2">
                  <div 
                    className="bg-white h-2 rounded-full transition-all"
                    style={{ width: `${progressToNextMilestone}%` }}
                  />
                </div>
                <p className="text-sm opacity-90">
                  {nextMilestone - points} points until {nextMilestone} points milestone
                </p>
              </Card>

              {/* Badges */}
              <Card className="p-6">
                <h2 className="mb-6">Achievements & Badges</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {badges.map((badge) => {
                    const Icon = badge.icon;
                    return (
                      <div 
                        key={badge.name}
                        className={`border rounded-lg p-4 text-center ${
                          badge.earned 
                            ? 'bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200' 
                            : 'bg-gray-50 border-gray-200 opacity-50'
                        }`}
                      >
                        <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 ${
                          badge.earned 
                            ? 'bg-gradient-to-br from-purple-500 to-pink-500 text-white' 
                            : 'bg-gray-300 text-gray-500'
                        }`}>
                          <Icon className="w-8 h-8" />
                        </div>
                        <h4 className="mb-1">{badge.name}</h4>
                        <p className="text-xs text-gray-500">{badge.requirement}</p>
                        {badge.earned && (
                          <Badge variant="secondary" className="mt-2 bg-green-100 text-green-700 text-xs">
                            Earned!
                          </Badge>
                        )}
                      </div>
                    );
                  })}
                </div>
              </Card>

              {/* Certificate */}
              <Card className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="mb-1">Impact Certificate</h3>
                    <p className="text-gray-600 text-sm">Download your certificate of contribution</p>
                  </div>
                  <Download className="w-6 h-6 text-gray-400" />
                </div>
                <div className="border-2 border-dashed border-purple-200 rounded-lg p-6 text-center bg-gradient-to-br from-purple-50 to-pink-50">
                  <Trophy className="w-12 h-12 text-purple-600 mx-auto mb-3" />
                  <p className="text-sm text-gray-600 mb-4">
                    You've helped make a difference in your community!
                  </p>
                  <Button 
                    variant="outline" 
                    disabled={points < 50}
                    className="border-purple-600 text-purple-600 hover:bg-purple-50"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    {points >= 50 ? 'Download Certificate' : 'Earn 50 points to unlock'}
                  </Button>
                </div>
              </Card>
            </div>

            {/* Leaderboard */}
            <div className="lg:col-span-1">
              <Card className="p-6 sticky top-24">
                <div className="flex items-center gap-2 mb-6">
                  <Trophy className="w-5 h-5 text-purple-600" />
                  <h2>Leaderboard</h2>
                </div>

                {loading ? (
                  <div className="text-center py-8 text-gray-500">Loading...</div>
                ) : leaderboard.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No data yet</p>
                ) : (
                  <div className="space-y-3">
                    {leaderboard.slice(0, 10).map((entry, index) => {
                      const isCurrentUser = entry.id === user.id;
                      return (
                        <div 
                          key={entry.id}
                          className={`flex items-center gap-3 p-3 rounded-lg ${
                            isCurrentUser 
                              ? 'bg-gradient-to-r from-purple-100 to-pink-100 border-2 border-purple-300' 
                              : 'bg-gray-50'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            index === 0 ? 'bg-yellow-400 text-white' :
                            index === 1 ? 'bg-gray-300 text-white' :
                            index === 2 ? 'bg-orange-400 text-white' :
                            'bg-gray-200 text-gray-600'
                          }`}>
                            {index < 3 ? (
                              <Trophy className="w-4 h-4" />
                            ) : (
                              <span className="text-xs">{index + 1}</span>
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="text-sm">
                              {entry.name}
                              {isCurrentUser && (
                                <Badge variant="secondary" className="ml-2 text-xs bg-purple-200 text-purple-700">
                                  You
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-gray-500">
                              {entry.tasksCompleted} tasks completed
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="text-purple-600">{entry.points}</div>
                            <p className="text-xs text-gray-500">points</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-start gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm text-blue-900 mb-1">Keep Going!</h4>
                      <p className="text-xs text-blue-700">
                        Each completed task earns you 10 points and brings you closer to the top!
                      </p>
                    </div>
                  </div>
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
