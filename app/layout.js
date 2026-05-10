export const metadata = {
  title: "Translate",
  description: "AI-powered translator — 12 languages",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  );
}
