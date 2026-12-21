import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { MemoryRouter, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { AuthProvider } from './AuthProvider';
import apiClient from '@/api/client';
import { useAuthStore } from '@/store/authStore';

vi.mock('@/api/client', () => ({
  default: { get: vi.fn() },
}));

const encodePayload = (payload: Record<string, string>) =>
  btoa(JSON.stringify(payload)).replace(/=+$/, '');

const createJwt = (sub: string) => `header.${encodePayload({ sub })}.signature`;

const LocationProbe = () => {
  const location = useLocation();
  const navigationType = useNavigationType();

  return (
    <div>
      <span data-testid="pathname">{location.pathname}</span>
      <span data-testid="search">{location.search}</span>
      <span data-testid="navigation-type">{navigationType}</span>
    </div>
  );
};

const renderAt = (entry: string) =>
  render(
    <MantineProvider>
      <MemoryRouter initialEntries={[entry]}>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<LocationProbe />} />
            <Route path="/editor/:id" element={<LocationProbe />} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    </MantineProvider>,
  );

describe('AuthProvider', () => {
  beforeEach(() => {
    vi.mocked(apiClient.get).mockReset();
    useAuthStore.setState({ user: null, token: null });
  });

  it('jwt 쿼리가 없으면 API를 부르지 않고 현재 라우트를 그대로 렌더링한다', () => {
    renderAt('/editor/abc?tab=rsvp');

    expect(screen.getByTestId('pathname')).toHaveTextContent('/editor/abc');
    expect(screen.getByTestId('search')).toHaveTextContent('?tab=rsvp');
    expect(apiClient.get).not.toHaveBeenCalled();
  });

  it('jwt 쿼리로 로그인하면 사용자를 저장하고 jwt만 URL에서 replace로 지운다', async () => {
    const jwt = createJwt('user-1');
    vi.mocked(apiClient.get).mockResolvedValue({ data: { id: 'user-1', email: 'a@b.c' } });

    renderAt(`/editor/abc?jwt=${jwt}&tab=rsvp`);

    await waitFor(() => {
      expect(screen.getByTestId('search')).toHaveTextContent('?tab=rsvp');
    });
    expect(screen.getByTestId('pathname')).toHaveTextContent('/editor/abc');
    expect(screen.getByTestId('navigation-type')).toHaveTextContent('REPLACE');
    expect(apiClient.get).toHaveBeenCalledWith('/api/users/user-1', {
      headers: { Authorization: `Bearer ${jwt}` },
    });
    expect(useAuthStore.getState().token).toBe(jwt);
    expect(useAuthStore.getState().user).toEqual({ id: 'user-1', email: 'a@b.c' });
  });

  it('사용자 조회가 실패하면 로그아웃 상태로 남는다', async () => {
    useAuthStore.setState({ token: 'stale-token' });
    vi.mocked(apiClient.get).mockRejectedValue(new Error('unauthorized'));

    renderAt(`/?jwt=${createJwt('user-1')}`);

    await waitFor(() => {
      expect(useAuthStore.getState().token).toBeNull();
    });
    expect(apiClient.get).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('pathname')).toHaveTextContent('/');
    expect(useAuthStore.getState().user).toBeNull();
  });
});
