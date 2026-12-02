import React from 'react';
import Card from '../components/Card';
import { useTheme } from '../context/ThemeContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { BarChart3, Users, TrendingUp, Activity } from 'lucide-react';

const Dashboard: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [visitCount, setVisitCount] = useLocalStorage<number>('visitCount', 0);

  React.useEffect(() => {
    setVisitCount((prev) => (prev || 0) + 1);
  }, [setVisitCount]);

  const stats = [
    {
      icon: <BarChart3 className="w-8 h-8 text-purple-600" />,
      title: 'Total Views',
      value: '12,345',
      change: '+12.5%',
      color: 'purple',
    },
    {
      icon: <Users className="w-8 h-8 text-blue-600" />,
      title: 'Active Users',
      value: '1,234',
      change: '+8.2%',
      color: 'blue',
    },
    {
      icon: <TrendingUp className="w-8 h-8 text-green-600" />,
      title: 'Revenue',
      value: '$45,678',
      change: '+23.1%',
      color: 'green',
    },
    {
      icon: <Activity className="w-8 h-8 text-pink-600" />,
      title: 'Engagement',
      value: '89.2%',
      change: '+5.4%',
      color: 'pink',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">Dashboard</h1>
            <p className="text-gray-600">Welcome to your dashboard overview</p>
          </div>
          <div className="flex items-center space-x-4 mt-4 md:mt-0">
            <button
              onClick={toggleTheme}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Theme: {theme}
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-gray-50 rounded-lg">{stat.icon}</div>
                <span className="text-sm font-semibold text-green-600">{stat.change}</span>
              </div>
              <h3 className="text-sm font-medium text-gray-600 mb-1">{stat.title}</h3>
              <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card
            title="Visit Counter"
            description={`You've visited this dashboard ${visitCount || 0} time${
              (visitCount || 0) !== 1 ? 's' : ''
            }. This counter persists using localStorage.`}
          >
            <div className="mt-4">
              <button
                onClick={() => setVisitCount(0)}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                Reset Counter
              </button>
            </div>
          </Card>

          <Card
            title="Theme Context"
            description="This dashboard demonstrates the use of React Context for theme management. Click the theme button above to toggle between themes."
          >
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-700">
                Current theme: <strong className="text-purple-600">{theme}</strong>
              </p>
            </div>
          </Card>
        </div>

        {/* Additional Content */}
        <Card
          title="Dashboard Features"
          description="This dashboard page showcases various features including custom hooks, context providers, and reusable components."
        >
          <div className="mt-4 space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <span className="text-gray-700">Custom useLocalStorage hook</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-pink-500 rounded-full"></div>
              <span className="text-gray-700">Theme Context provider</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span className="text-gray-700">Reusable Card component</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-gray-700">Responsive grid layout</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;

