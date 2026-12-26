import './globals.css';

export const metadata = {
  title: 'AI Personalized Roadmap',
  description: 'Roadmap belajar sesuai tujuan dan waktu Anda.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
