import React, { createContext, useContext, useState } from 'react';
import { createPortal } from 'react-dom';
import LoadingSpinner from './LoadingSpinner';

const GlobalLoadingContext = createContext();

export const useGlobalLoading = () => {
  const context = useContext(GlobalLoadingContext);
  if (!context) {
    throw new Error('useGlobalLoading must be used within a GlobalLoadingProvider');
  }
  return context;
};

export const GlobalLoadingProvider = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Loading...');

  const showLoading = (message = 'Loading...') => {
    setLoadingMessage(message);
    setIsLoading(true);
  };

  const hideLoading = () => {
    setIsLoading(false);
    setLoadingMessage('Loading...');
  };

  const contextValue = {
    isLoading,
    showLoading,
    hideLoading,
    setLoadingMessage
  };

  return (
    <GlobalLoadingContext.Provider value={contextValue}>
      {children}
      {isLoading && createPortal(
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999] flex items-center justify-center">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 mx-4 shadow-2xl max-w-sm w-full">
            <div className="flex flex-col items-center space-y-4">
              <LoadingSpinner size="lg" />
              <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Please wait
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm">
                  {loadingMessage}
                </p>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </GlobalLoadingContext.Provider>
  );
};

export default GlobalLoadingProvider;
