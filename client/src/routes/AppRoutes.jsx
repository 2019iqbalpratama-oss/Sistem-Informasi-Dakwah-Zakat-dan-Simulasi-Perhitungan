import { Suspense, lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import PageSkeleton from '../components/PageSkeleton';
import MainLayout from '../layouts/MainLayout';

const HomePage = lazy(() => import('../pages/HomePage'));
const EdukasiPage = lazy(() => import('../pages/EdukasiPage'));
const EdukasiDetailPage = lazy(() => import('../pages/EdukasiDetailPage'));
const PanduanDoaPage = lazy(() => import('../pages/PanduanDoaPage'));
const KalkulatorPage = lazy(() => import('../pages/KalkulatorPage'));
const FaqPage = lazy(() => import('../pages/FaqPage'));
const AboutPage = lazy(() => import('../pages/AboutPage'));
const LoginPage = lazy(() => import('../pages/LoginPage'));
const ProfilePage = lazy(() => import('../pages/ProfilePage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route
          path="/"
          element={
            <Suspense fallback={<PageSkeleton />}>
              <HomePage />
            </Suspense>
          }
        />
        <Route
          path="/edukasi"
          element={
            <Suspense fallback={<PageSkeleton />}>
              <EdukasiPage />
            </Suspense>
          }
        />
        <Route
          path="/edukasi/:slug"
          element={
            <Suspense fallback={<PageSkeleton />}>
              <EdukasiDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/panduan-doa"
          element={
            <Suspense fallback={<PageSkeleton />}>
              <PanduanDoaPage />
            </Suspense>
          }
        />
        <Route
          path="/kalkulator"
          element={
            <Suspense fallback={<PageSkeleton />}>
              <KalkulatorPage />
            </Suspense>
          }
        />
        <Route
          path="/faq"
          element={
            <Suspense fallback={<PageSkeleton />}>
              <FaqPage />
            </Suspense>
          }
        />
        <Route
          path="/tentang"
          element={
            <Suspense fallback={<PageSkeleton />}>
              <AboutPage />
            </Suspense>
          }
        />
        <Route
          path="/masuk"
          element={
            <Suspense fallback={<PageSkeleton />}>
              <LoginPage />
            </Suspense>
          }
        />
        <Route
          path="/profil"
          element={
            <Suspense fallback={<PageSkeleton />}>
              <ProfilePage />
            </Suspense>
          }
        />
        <Route
          path="*"
          element={
            <Suspense fallback={<PageSkeleton />}>
              <NotFoundPage />
            </Suspense>
          }
        />
      </Route>
    </Routes>
  );
}
