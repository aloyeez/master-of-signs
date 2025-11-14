import { useEffect } from 'react';
import { useHistory } from 'react-router-dom';

/**
 * Custom hook to handle browser back button navigation
 * This ensures the app responds to the phone's built-in back button
 */
export const useBackButton = () => {
  const history = useHistory();

  useEffect(() => {
    const handlePopState = () => {
      // Browser back button was pressed
      // React Router will handle the navigation automatically
    };

    // Listen to popstate event (triggered by browser back/forward buttons)
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [history]);
};
