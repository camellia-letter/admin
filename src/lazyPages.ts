import { lazy } from 'react';

// 페이지는 코드 분할을 위해 지연 로드한다
export const Dashboard = lazy(() => import('./pages/Dashboard'));
export const Editor = lazy(() => import('./pages/Editor'));
export const Settings = lazy(() => import('./pages/Settings'));
export const PrintDesignEditor = lazy(() => import('./pages/PrintDesignEditor'));
export const PrintInvitationsList = lazy(() => import('./pages/PrintInvitationsList'));
export const Users = lazy(() => import('./pages/Users'));
