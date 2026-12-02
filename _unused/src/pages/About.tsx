import React from 'react';
import Card from '../components/Card';
import { Code, Palette, Zap, Shield } from 'lucide-react';

const About: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            About
            <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              {' '}
              Light Refuge
            </span>
          </h1>
          <p className="text-xl text-gray-600">
            A modern, scalable React application built with best practices and modern tools.
          </p>
        </div>

        {/* Main Content */}
        <div className="space-y-8 mb-12">
          <Card
            title="Our Mission"
            description="To create beautiful, performant, and maintainable web applications using the latest technologies and best practices."
          >
            <p className="text-gray-700">
              Light Refuge is a demonstration of modern React development practices, showcasing
              TypeScript for type safety, Tailwind CSS for styling, and React Router for
              navigation.
            </p>
          </Card>

          <Card
            title="Technology Stack"
            description="Built with cutting-edge tools and frameworks for optimal performance and developer experience."
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <Code className="w-6 h-6 text-purple-600" />
                <div>
                  <p className="font-semibold text-gray-900">TypeScript</p>
                  <p className="text-sm text-gray-600">Type-safe JavaScript</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <Palette className="w-6 h-6 text-pink-600" />
                <div>
                  <p className="font-semibold text-gray-900">Tailwind CSS</p>
                  <p className="text-sm text-gray-600">Utility-first CSS</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <Zap className="w-6 h-6 text-blue-600" />
                <div>
                  <p className="font-semibold text-gray-900">React Router</p>
                  <p className="text-sm text-gray-600">Client-side routing</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <Shield className="w-6 h-6 text-green-600" />
                <div>
                  <p className="font-semibold text-gray-900">React 19</p>
                  <p className="text-sm text-gray-600">Latest React features</p>
                </div>
              </div>
            </div>
          </Card>

          <Card
            title="Project Structure"
            description="Organized codebase following industry best practices for scalability and maintainability."
          >
            <div className="space-y-2 text-gray-700">
              <p>
                <strong>Components:</strong> Reusable UI components (Navbar, Footer, Modal, Card)
              </p>
              <p>
                <strong>Pages:</strong> Route-level components (Home, About, Dashboard, NotFound)
              </p>
              <p>
                <strong>Hooks:</strong> Custom React hooks for reusable logic
              </p>
              <p>
                <strong>Context:</strong> React Context providers for global state management
              </p>
              <p>
                <strong>Utils:</strong> Utility functions and helpers
              </p>
            </div>
          </Card>
        </div>

        {/* Call to Action */}
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-8 text-white text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-lg mb-6 opacity-90">
            Explore the dashboard or check out the code to see how everything works.
          </p>
        </div>
      </div>
    </div>
  );
};

export default About;

