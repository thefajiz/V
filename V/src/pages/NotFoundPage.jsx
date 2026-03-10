import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';

const NotFoundPage = () => {
  return (
    <div className="flex flex-col items-center justify-center text-center px-4 min-h-[calc(100vh-8rem)]">
      <h1 className="text-6xl md:text-9xl font-extrabold text-phthalo-green dark:text-phthalo-green-light mb-4">
        404
      </h1>
      <h2 className="text-2xl md:text-4xl font-bold text-gray-800 dark:text-gray-200 mb-6">
        Oops! Page Not Found
      </h2>
      <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-md">
        It seems like the page you were looking for doesn't exist or has been moved.
      </p>
      <Link to="/chat">
        <Button variant="primary">
          Go Back Home
        </Button>
      </Link>
    </div>
  );
};

export default NotFoundPage; 