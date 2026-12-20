import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import RootLayout from './layouts/RootLayout/RootLayout';
import AboutPage from './pages/AboutPage/AboutPage';
import NotFoundPage from './pages/NotFoundPage/NotFoundPage';
import CharactersLayout from './layouts/CharactersLayout/CharactersLayout';
import CharacterDetailsPage from './pages/CharacterDetailsPage/CharacterDetailsPage';

export default function AppRouter() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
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
