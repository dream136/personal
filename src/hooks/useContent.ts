import { useState, useEffect, useCallback } from 'react';
import type { ContentData, ContentType, ApiResponse } from '../types/content';

const API_BASE = '/api';

// Fallback data (embedded at build time)
import awardsFallback from '../../data/awards.json';
import statsFallback from '../../data/stats.json';
import projectsFallback from '../../data/projects.json';
import galleryFallback from '../../data/gallery.json';
import skillsFallback from '../../data/skills.json';

const fallbacks: Record<ContentType, ContentData<unknown>> = {
  awards: awardsFallback,
  stats: statsFallback,
  projects: projectsFallback,
  gallery: galleryFallback,
  skills: skillsFallback,
};

export function useContent<T>(type: ContentType) {
  const [data, setData] = useState<ContentData<T> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/content/${type}`);
      if (response.ok) {
        const result = await response.json();
        setData(result);
      } else {
        // Use fallback on API error
        console.warn(`API failed for ${type}, using fallback`);
        setData(fallbacks[type] as ContentData<T>);
      }
    } catch (err) {
      // Use fallback on network error (e.g., static build)
      console.warn(`Network error for ${type}, using fallback`);
      setData(fallbacks[type] as ContentData<T>);
    } finally {
      setLoading(false);
    }
  }, [type]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}

// Auth hook
export function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  const login = async (password: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      if (response.ok) {
        const { token } = await response.json();
        localStorage.setItem('cms_token', token);
        setIsAuthenticated(true);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('cms_token');
    setIsAuthenticated(false);
  };

  const verifyAuth = async () => {
    const token = localStorage.getItem('cms_token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/auth/verify`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setIsAuthenticated(response.ok);
    } catch {
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    verifyAuth();
  }, []);

  return { isAuthenticated, loading, login, logout };
}

// Content mutation hook
export function useContentMutation<T>() {
  const getToken = () => localStorage.getItem('cms_token');

  const request = async <R>(
    method: string,
    path: string,
    body?: unknown
  ): Promise<ApiResponse<R>> => {
    const token = getToken();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}/content${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    return response.json();
  };

  return {
    updateAll: (type: ContentType, data: ContentData<T>) =>
      request('PUT', `/${type}`, data),

    add: (type: ContentType, item: Omit<T, 'id'>) =>
      request('POST', `/${type}`, item),

    update: (type: ContentType, id: string, item: Partial<T>) =>
      request('PUT', `/${type}/${id}`, item),

    remove: (type: ContentType, id: string) =>
      request('DELETE', `/${type}/${id}`),
  };
}

// Image upload hook
export function useImageUpload() {
  const upload = async (file: File): Promise<string | null> => {
    const token = localStorage.getItem('cms_token');
    if (!token) return null;

    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await fetch(`${API_BASE}/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (response.ok) {
        const { url } = await response.json();
        return url;
      }
      return null;
    } catch (error) {
      console.error('Upload error:', error);
      return null;
    }
  };

  return { upload };
}