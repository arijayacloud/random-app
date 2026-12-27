import './globals.css';
import Navbar from './components/Navbar';

export const metadata = {
  title: 'AI Personalized Roadmap',
  description: 'Roadmap belajar sesuai tujuan dan waktu Anda.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
