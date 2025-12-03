
import React, { useState } from 'react';
import { isFirebaseInitialized } from '../db';
import { AlertTriangle, X } from 'lucide-react';

const DemoBanner: React.FC = () => {
  const [isVisible, setIsVisible] = useState(true);

  // If Firebase IS configured, do not show this banner.
  if (isFirebaseInitialized || !isVisible) {
    return null;
  }

  return (
    <div className="bg-amber-50 border-b border-amber-200 px-4 py-3 sm:px-6 sticky top-0 z-[60]">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center">
          <span className="flex p-2 rounded-lg bg-amber-100 text-amber-600">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="ml-3 font-medium text-amber-900">
            <span className="md:hidden">Local Demo Mode</span>
            <span className="hidden md:inline">Running in Local Demo Mode</span>
          </div>
        </div>
        <div className="order-3 mt-2 flex-shrink-0 w-full sm:order-2 sm:mt-0 sm:w-auto">
          <p className="text-sm text-amber-800">
             Data is saved to this browser only. To test Admin Review, use <strong>two tabs in this same browser window</strong>.
          </p>
        </div>
        <div className="order-2 flex-shrink-0 sm:order-3 sm:ml-3">
          <button
            type="button"
            onClick={() => setIsVisible(false)}
            className="-mr-1 flex p-2 rounded-md hover:bg-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500 sm:-mr-2"
          >
            <span className="sr-only">Dismiss</span>
            <X className="h-5 w-5 text-amber-600" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default DemoBanner;
