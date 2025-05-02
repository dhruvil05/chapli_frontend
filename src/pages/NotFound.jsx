import { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';

function NotFound() {
  const [isAnimating, setIsAnimating] = useState(false);
  
  useEffect(() => {
    // Start animation after component mounts
    setIsAnimating(true);
  }, []);
  return (
    <div className="bg-gray-50 min-h-screen flex flex-col items-center justify-center p-4">
      <div className={`transition-all duration-700 transform ${isAnimating ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
        <div className="text-center">
          <h1 className="text-9xl font-bold text-gray-900 mb-2">404</h1>
          <h2 className="text-2xl font-medium text-gray-600 mb-6">Page not found</h2>
          
          <button 
            onClick={() => window.history.back()}
            className="inline-flex items-center px-4 py-2 bg-gray-800 text-white rounded-md hover:bg-gray-700 transition-colors duration-300"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go back
          </button>
        </div>
      </div>
    </div>
  )
}

export default NotFound