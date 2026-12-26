import { Outlet, Route, Routes } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import ClerkAuthProvider from "@/components/auth/ClerkAuthProvider";
import SiteLayout from "@/components/site/SiteLayout";
import { I18nProvider } from "@/lib/i18n";
import Home from "@/pages/Home";
import About from "@/pages/About";
import Products from "@/pages/Products";
import ProductDetail from "@/pages/ProductDetail";
import Solutions from "@/pages/Solutions";
import Research from "@/pages/Research";
import Dealer from "@/pages/Dealer";
import Contact from "@/pages/Contact";
import FindDealer from "@/pages/FindDealer";
import NotFound from "@/pages/NotFound";
import { SignInPage, SignUpPage } from "@/pages/Auth";
import AdminLayout from "@/pages/admin/AdminLayout";
import Dashboard from "@/pages/admin/Dashboard";
import AdminProducts from "@/pages/admin/AdminProducts";
import { AdminCategories, AdminLeaders } from "@/pages/admin/AdminCatalog";
import AdminSubmissions from "@/pages/admin/AdminSubmissions";
import { AdminSite, AdminUsers } from "@/pages/admin/AdminSettings";

// One <Route> per page; BrowserRouter already wraps this in main.tsx.
// Clerk only wraps auth/admin routes so the public site never waits on sign-in config.
export default function App() {
  return (
    <I18nProvider>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:slug" element={<ProductDetail />} />
          <Route path="/solutions" element={<Solutions />} />
          <Route path="/research" element={<Research />} />
          <Route path="/become-a-dealer" element={<Dealer />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/find-a-dealer" element={<FindDealer />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route element={<ClerkAuthProvider><Outlet /></ClerkAuthProvider>}>
          <Route path="/sign-in/*" element={<SignInPage />} />
          <Route path="/sign-up/*" element={<SignUpPage />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="leaders" element={<AdminLeaders />} />
            <Route path="dealers" element={<AdminSubmissions key="dealers" kind="dealers" />} />
            <Route path="enquiries" element={<AdminSubmissions key="enquiries" kind="enquiries" />} />
            <Route path="site" element={<AdminSite />} />
            <Route path="users" element={<AdminUsers />} />
          </Route>
        </Route>
      </Routes>
      <Toaster richColors />
    </I18nProvider>
  );
}
