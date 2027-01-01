import { Layout } from "./components/Layout";
import { useRouter } from "./lib/router";
import { HomePage } from "./pages/HomePage";
import { UseCasesPage } from "./pages/UseCasesPage";
import { FincotermDashboardPage } from "./pages/FincotermDashboardPage";
import { TokensPage } from "./pages/TokensPage";
import { BlogPage } from "./pages/BlogPage";
import { DocsPage } from "./pages/DocsPage";
import { DaoPage, NewProposalPage } from "./pages/DaoPage";
import { LoginPage, RegisterPage, RecoverPasswordPage } from "./pages/AuthPages";
import { SupportPage, LegalPage } from "./pages/SupportAndLegalPages";
import { WhitepaperPage } from "./pages/WhitepaperPage";

function App() {
  const { pathname } = useRouter();
  const path = pathname.replace(/\/+$/, "") || "/";

  let content: React.ReactNode;

  if (path === "/") {
    content = <HomePage />;
  } else if (path === "/casos") {
    content = <UseCasesPage />;
  } else if (path === "/dashboard") {
    content = <FincotermDashboardPage />;
  } else if (path === "/tokens") {
    content = <TokensPage />;
  } else if (path === "/publicaciones") {
    content = <BlogPage />;
  } else if (path.startsWith("/publicaciones/categoria/")) {
    const cat = decodeURIComponent(path.replace("/publicaciones/categoria/", ""));
    content = <BlogPage category={cat} />;
  } else if (path.startsWith("/publicaciones/")) {
    const slug = path.replace("/publicaciones/", "");
    content = <BlogPage slug={slug} />;
  } else if (path === "/whitepaper") {
    content = <WhitepaperPage />;
  } else if (path === "/docs") {
    content = <DocsPage />;
  } else if (path.startsWith("/docs/")) {
    content = <DocsPage subPath={path.replace("/docs/", "")} />;
  } else if (path === "/xips" || path === "/dao") {
    content = <DaoPage />;
  } else if (path === "/xips/nueva" || path === "/dao/propuesta/nueva") {
    content = <NewProposalPage />;
  } else if (path === "/login") {
    content = <LoginPage />;
  } else if (path === "/registro") {
    content = <RegisterPage />;
  } else if (path === "/recuperar-password") {
    content = <RecoverPasswordPage />;
  } else if (path === "/soporte") {
    content = <SupportPage />;
  } else if (path === "/privacidad") {
    content = <LegalPage type="privacidad" />;
  } else if (path === "/terminos") {
    content = <LegalPage type="terminos" />;
  } else if (path === "/cookies" || path === "/politica-cookies") {
    content = <LegalPage type="cookies" />;
  } else {
    content = <HomePage />;
  }

  return <Layout>{content}</Layout>;
}

export default App;
