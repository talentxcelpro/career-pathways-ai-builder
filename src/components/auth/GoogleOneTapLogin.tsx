import React, { useEffect, useCallback } from 'react';
import { FastGoogleOneTap } from './FastGoogleOneTap';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { resolvePostAuthDestination } from '@/utils/intentRouting';

interface GoogleOneTapLoginProps {
  disabled?: boolean;
  autoSelect?: boolean;
  requireValueTrigger?: boolean;
}

const hasActiveAuthSession = (): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('sb-') && key.endsWith('-auth-token')) {
        const item = localStorage.getItem(key);
        if (item) {
          const parsed = JSON.parse(item);
          if (parsed?.user) {
            const now = Math.floor(Date.now() / 1000);
            if (parsed.refresh_token || !parsed.expires_at || parsed.expires_at > now) {
              return true;
            }
          }
        }
      }
    }
  } catch {}
  return false;
};

// Strictly internal/auth routes where floating auto-auth prompt should not appear
const APP_ROUTE_PREFIXES = [
  '/auth',
  '/login',
  '/signup',
  '/dashboard',
  '/command-center',
  '/employer',
  '/settings',
  '/admin',
  '/jobs/manage',
  '/jobs/post',
  '/launch',
  '/diagnostics',
  '/debug'
];

export const GoogleOneTapLogin: React.FC<GoogleOneTapLoginProps> = ({ 
  disabled = false,
  autoSelect = true,
  requireValueTrigger = true,
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [valueTriggered, setValueTriggered] = React.useState(!requireValueTrigger);

  useEffect(() => {
    if (!requireValueTrigger) {
      setValueTriggered(true);
      return;
    }
    const onTrigger = () => setValueTriggered(true);
    window.addEventListener('txc:trigger-one-tap', onTrigger);
    return () => window.removeEventListener('txc:trigger-one-tap', onTrigger);
  }, [requireValueTrigger]);

  const handleSuccess = useCallback(() => {
    console.log('🎉 Google One Tap login successful!');
    const urlParams = new URLSearchParams(window.location.search);
    localStorage.removeItem('subdomain_redirect');
    
    // If user signed in while on an auth/login page, route them cleanly to target
    if (window.location.pathname.startsWith('/auth') || window.location.pathname.startsWith('/login')) {
      const destination = resolvePostAuthDestination({
        searchParams: urlParams,
      });
      if (destination.startsWith('http://') || destination.startsWith('https://')) {
        window.location.replace(destination);
      } else {
        navigate(destination, { replace: true });
      }
      return;
    }

    // On landing or content page across any domain: reload in place to immediately hydrate session
    window.location.reload();
  }, [navigate]);

  // Cancel immediately if user is already authenticated
  useEffect(() => {
    if (user && window.google?.accounts?.id?.cancel) {
      window.google.accounts.id.cancel();
    }
  }, [user]);

  // If user is authenticated in React state or an active unexpired session exists, or cold visit without value trigger, DO NOT SHOW
  if (disabled || user || !valueTriggered || hasActiveAuthSession()) {
    return null;
  }

  // If on an internal application route, DO NOT SHOW
  const isInternalRoute = APP_ROUTE_PREFIXES.some(prefix => location.pathname.startsWith(prefix));
  if (isInternalRoute) {
    return null;
  }

  return (
    <FastGoogleOneTap
      onSuccess={handleSuccess}
      autoSelect={autoSelect}
      disabled={false}
    />
  );
};
