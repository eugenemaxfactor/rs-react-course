import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import RootLayout from './layouts/RootLayout';
import AboutPage from './pages/AboutPage';
import NotFoundPage from './pages/NotFoundPage';
import CharactersLayout from './layouts/CharactersLayout';
import CharacterDetailsPage from './pages/CharacterDetailsPage';

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RootLayout />}>
          <Route index element={<Navigate to="/characters" replace />} />
          <Route path="characters" element={<CharactersLayout />}>
            <Route path=":id" element={<CharacterDetailsPage />} />
          </Route>
          <Route path="about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
