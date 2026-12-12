import { Route, Routes, Link } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Empty from './components/Empty.jsx';
import Home from './pages/Home.jsx';
import Catalog from './pages/Catalog.jsx';
import ProductPage from './pages/ProductPage.jsx';
import Cart from './pages/Cart.jsx';
import Checkout from './pages/Checkout.jsx';
import Orders from './pages/Orders.jsx';
import Discounts from './pages/Discounts.jsx';
import Favorites from './pages/Favorites.jsx';
import Profile from './pages/Profile.jsx';
import AdminLogin from './pages/admin/AdminLogin.jsx';
import AdminPanel from './pages/admin/AdminPanel.jsx';
import { BoxIcon } from './components/Icons.jsx';

function NotFound() {
  return (
    <Empty
      icon={<BoxIcon size={34} />}
      title="Sahifa topilmadi"
      text="Bu sahifa mavjud emas yoki ko’chirilgan."
      action="Bosh sahifaga"
      to="/"
    />
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/katalog" element={<Catalog />} />
        <Route path="/katalog/:slug" element={<Catalog />} />
        <Route path="/mahsulot/:id" element={<ProductPage />} />
        <Route path="/savat" element={<Cart />} />
        <Route path="/buyurtma" element={<Checkout />} />
        <Route path="/buyurtmalar" element={<Orders />} />
        <Route path="/chegirmalar" element={<Discounts />} />
        <Route path="/sevimlilar" element={<Favorites />} />
        <Route path="/profil" element={<Profile />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminPanel />} />
    </Routes>
  );
}
