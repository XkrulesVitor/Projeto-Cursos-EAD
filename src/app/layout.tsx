import type { Metadata } from "next";
import "@fontsource/bricolage-grotesque/600.css";
import "@fontsource/bricolage-grotesque/700.css";
import "@fontsource/bricolage-grotesque/800.css";
import "@fontsource/figtree/400.css";
import "@fontsource/figtree/500.css";
import "@fontsource/figtree/600.css";
import "@fontsource/figtree/700.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import { AppShell } from "@/components/layout/AppShell";
import { StoreProvider } from "@/context/StoreContext";
import { ThemeProvider } from "@/context/ThemeContext";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://xkrulesvitor.github.io/Projeto-Cursos-EAD/"),
  title: "Cursos EAD | Trilhas de Engenharia de Software, Web, Back-End e IA",
  description:
    "Loja de trilhas de capacitação técnica do Núcleo de Projetos: 25 trilhas, 92 cursos e 564 horas em Web, Back-End, Software, Dados, Cloud e Vibe Coding.",
  keywords: [
    "Cursos EAD",
    "Engenharia de Software",
    "Next.js",
    "TypeScript",
    "Python",
    "Vibe Coding",
    "IA Generativa",
    "Núcleo de Projetos",
  ],
  authors: [{ name: "Vitor Hugo Felipe Noronha", url: "https://github.com/XkrulesVitor" }],
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "https://xkrulesvitor.github.io/Projeto-Cursos-EAD/",
    siteName: "Cursos EAD",
    title: "Cursos EAD | 25 Trilhas de Engenharia de Software, Web, Back-End e IA",
    description:
      "92 cursos e 564 horas com ementa aberta módulo a módulo, motor transacional de checkout, modo claro/escuro e certificado imprimível.",
    images: [
      {
        url: "/images/hero-studio.jpg",
        width: 1200,
        height: 750,
        alt: "Cursos EAD - Trilhas práticas de engenharia de software e IA",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cursos EAD | 25 Trilhas de Tecnologia e IA",
    description:
      "92 cursos e 564 horas com ementa aberta, descontos progressivos e motor transacional de checkout.",
    images: ["/images/hero-studio.jpg"],
  },
};

// Script inline para evitar flash de tema claro/escuro antes da hidratacao React
const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('cursos_ead_theme_v1');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-dvh antialiased">
        <ThemeProvider>
          <StoreProvider>
            <AppShell>{children}</AppShell>
          </StoreProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
