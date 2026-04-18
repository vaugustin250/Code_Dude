import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../utils/api';

const OAuthCallback = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    const finalizeLogin = async () => {
      const params = new URLSearchParams(location.search);
      const token = params.get('token');

      if (!token) {
        setError('OAuth login failed. No token received.');
        return;
      }

      localStorage.setItem('token', token);

      try {
        const response = await api.get('/auth/profile');
        const user = response.data.user;
        if (user) {
          localStorage.setItem('userId', user.id || user._id);
          localStorage.setItem('userName', user.username || user.email || 'User');
        }
        navigate('/dashboard', { replace: true });
      } catch (err) {
        setError('OAuth login failed. Please try again.');
      }
    };

    finalizeLogin();
  }, [location.search, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 text-white">
      <div className="text-center">
        {error ? (
          <>
            <h1 className="text-xl font-semibold mb-2">Login failed</h1>
            <p className="text-gray-400">{error}</p>
          </>
        ) : (
          <>
            <h1 className="text-xl font-semibold mb-2">Signing you in...</h1>
            <p className="text-gray-400">Please wait a moment.</p>
          </>
        )}
      </div>
    </div>
  );
};

export default OAuthCallback;
