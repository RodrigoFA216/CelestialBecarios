import "./globals.css";

export const metadata = {
  title: "Celestial Becarios",
  description: "Seguimiento de becarios, proyectos y horas"
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
