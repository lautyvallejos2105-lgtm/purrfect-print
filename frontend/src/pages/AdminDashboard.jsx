import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { 
  BarChart3, Clock, Package, PlusCircle, LogOut, Trash2, 
  UploadCloud, User, FileText, CheckCircle, ShieldAlert, Edit, FolderHeart
} from 'lucide-react';
import { API_BASE_URL } from '../config';
import { generateReceiptPdf } from '../utils/generateReceiptPdf';
import './AdminDashboard.css';

export const AdminDashboard = () => {
  const [pedidos, setPedidos] = useState([]);
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [subcategorias, setSubcategorias] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);
  const [soporteMensajes, setSoporteMensajes] = useState([]);
  const [promos, setPromos] = useState([]);
  const [anuncios, setAnuncios] = useState([]);
  const [fileAnuncio, setFileAnuncio] = useState(null);
  const [uploadAnuncioLoading, setUploadAnuncioLoading] = useState(false);
  const [promoForms, setPromoForms] = useState([
    { titulo: '', icono: '', precio: '', items: [{ nombre: '' }] }
  ]);
  const [selectedPedidos, setSelectedPedidos] = useState([]);
  const [selectedSoportes, setSelectedSoportes] = useState([]);
  const [selectedProductos, setSelectedProductos] = useState([]);
  const [formData, setFormData] = useState({
    nombre: '', 
    categoria: '', 
    subcategoria_id: '', 
    precio: '', 
    stock: '', 
    descripcion: '', 
    imagen_url: '',
    en_oferta: false,
    porcentaje_descuento: 0
  });
  const [imageFile, setImageFile] = useState(null);
  const [aboutForm, setAboutForm] = useState({
    titulo: 'Quiénes Somos',
    subtitulo: '',
    contenido: '',
    banner_url: '',
    imagen_url: '',
  });
  const [aboutBannerFile, setAboutBannerFile] = useState(null);
  const [aboutImageFile, setAboutImageFile] = useState(null);
  const [removeAboutBanner, setRemoveAboutBanner] = useState(false);
  const [removeAboutImage, setRemoveAboutImage] = useState(false);
  const [aboutSaving, setAboutSaving] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('pedidos');
  const navigate = useNavigate();

  const token = localStorage.getItem('token') || '';
  const adminUser = localStorage.getItem('adminUser') || 'Administrador';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('adminUser');
    navigate('/acceso-privado-purrfect');
  };

  const fetchData = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      if (token) {
        const resPedidos = await axios.get(`${API_BASE_URL}/api/pedidos`, config);
        const dataPedidos = Array.isArray(resPedidos.data) ? resPedidos.data : [];
        setPedidos(dataPedidos);
        const pedidoIds = dataPedidos.map(p => p.id);
        setSelectedPedidos(prev => prev.filter(id => pedidoIds.includes(id)));

        const resSoporte = await axios.get(`${API_BASE_URL}/api/soporte`, config);
        const dataSoporte = Array.isArray(resSoporte.data) ? resSoporte.data : [];
        setSoporteMensajes(dataSoporte);
        const soporteIds = dataSoporte.map(s => s.id);
        setSelectedSoportes(prev => prev.filter(id => soporteIds.includes(id)));
      }
      
      const resProductos = await axios.get(`${API_BASE_URL}/api/productos`);
      const dataProductos = Array.isArray(resProductos.data) ? resProductos.data : [];
      setProductos(dataProductos);
      const productIds = dataProductos.map(p => p.id);
      setSelectedProductos(prev => prev.filter(id => productIds.includes(id)));

      const resCategorias = await axios.get(`${API_BASE_URL}/api/categorias`);
      setCategorias(Array.isArray(resCategorias.data) ? resCategorias.data : []);

      const resSubcategorias = await axios.get(`${API_BASE_URL}/api/subcategorias`);
      setSubcategorias(Array.isArray(resSubcategorias.data) ? resSubcategorias.data : []);

      const resPromos = await axios.get(`${API_BASE_URL}/api/promos`);
      setPromos(Array.isArray(resPromos.data) ? resPromos.data : []);

      const resAnuncios = await axios.get(`${API_BASE_URL}/api/anuncios`);
      setAnuncios(Array.isArray(resAnuncios.data) ? resAnuncios.data : []);

      const resAbout = await axios.get(`${API_BASE_URL}/api/quienes-somos`);
      if (resAbout.data) {
        setAboutForm({
          titulo: resAbout.data.titulo || 'Quiénes Somos',
          subtitulo: resAbout.data.subtitulo || '',
          contenido: resAbout.data.contenido || '',
          banner_url: resAbout.data.banner_url || '',
          imagen_url: resAbout.data.imagen_url || '',
        });
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        handleLogout();
      }
    }
  };

  const handleSaveAbout = async (e) => {
    e.preventDefault();
    setAboutSaving(true);
    try {
      const fd = new FormData();
      fd.append('titulo', aboutForm.titulo);
      fd.append('subtitulo', aboutForm.subtitulo);
      fd.append('contenido', aboutForm.contenido);
      if (removeAboutBanner) fd.append('eliminar_banner', 'true');
      if (removeAboutImage) fd.append('eliminar_imagen', 'true');
      if (aboutBannerFile) fd.append('banner', aboutBannerFile);
      if (aboutImageFile) fd.append('imagen', aboutImageFile);

      const res = await axios.put(`${API_BASE_URL}/api/quienes-somos`, fd, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });
      if (res.data?.data) setAboutForm(res.data.data);
      setAboutBannerFile(null);
      setAboutImageFile(null);
      setRemoveAboutBanner(false);
      setRemoveAboutImage(false);
      alert('Página "Quiénes Somos" actualizada correctamente.');
    } catch (error) {
      console.error('Error updating Quiénes Somos:', error);
      alert(error.response?.data?.message || 'Error al guardar Quiénes Somos.');
    } finally {
      setAboutSaving(false);
    }
  };

  const handleCreatePromos = async (e) => {
    e.preventDefault();
    const invalida = promoForms.find(p => !p.titulo.trim() || !p.precio);
    if (invalida) {
      alert('Completa el título y precio de todas las promos.');
      return;
    }
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      for (const promo of promoForms) {
        const descripcion = promo.items.filter(i => i.nombre.trim()).map(i => i.nombre.trim()).join(' + ');
        await axios.post(`${API_BASE_URL}/api/promos`, {
          titulo: promo.titulo,
          icono: promo.icono || '✨',
          precio: promo.precio,
          descripcion
        }, config);
      }
      alert(`¡${promoForms.length > 1 ? promoForms.length + ' promos creadas' : 'Promo creada'} con éxito!`);
      setPromoForms([{ titulo: '', icono: '', precio: '', items: [{ nombre: '' }] }]);
      fetchData();
    } catch (err) {
      alert('Error al crear promo: ' + (err.response?.data?.message || err.message));
    }
  };

  const updatePromoField = (pi, field, value) => {
    setPromoForms(prev => prev.map((p, i) => i === pi ? { ...p, [field]: value } : p));
  };
  const updatePromoItem = (pi, ii, value) => {
    setPromoForms(prev => prev.map((p, i) => i === pi
      ? { ...p, items: p.items.map((it, j) => j === ii ? { nombre: value } : it) }
      : p
    ));
  };
  const addItemToPromo = (pi) => {
    setPromoForms(prev => prev.map((p, i) => i === pi ? { ...p, items: [...p.items, { nombre: '' }] } : p));
  };
  const removeItemFromPromo = (pi, ii) => {
    setPromoForms(prev => prev.map((p, i) => i === pi
      ? { ...p, items: p.items.filter((_, j) => j !== ii) }
      : p
    ));
  };
  const addNewPromoForm = () => {
    setPromoForms(prev => [...prev, { titulo: '', icono: '', precio: '', items: [{ nombre: '' }] }]);
  };
  const removePromoForm = (pi) => {
    if (promoForms.length === 1) return;
    setPromoForms(prev => prev.filter((_, i) => i !== pi));
  };

  const handleDeletePromo = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar esta promo?')) return;
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.delete(`${API_BASE_URL}/api/promos/${id}`, config);
      fetchData();
    } catch (err) {
      alert('Error al eliminar promo: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleUploadAnuncio = async (e) => {
    e.preventDefault();
    if (!fileAnuncio) {
      alert('Debes seleccionar un archivo para el anuncio.');
      return;
    }
    setUploadAnuncioLoading(true);
    try {
      const data = new FormData();
      data.append('archivo', fileAnuncio);
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.post(`${API_BASE_URL}/api/anuncios`, data, config);
      alert('Anuncio subido exitosamente.');
      setFileAnuncio(null);
      document.getElementById('anuncioFileInput').value = '';
      fetchData();
    } catch (error) {
      console.error(error);
      alert('Error al subir anuncio.');
    } finally {
      setUploadAnuncioLoading(false);
    }
  };

  const handleDeleteAnuncio = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar este anuncio?')) return;
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.delete(`${API_BASE_URL}/api/anuncios/${id}`, config);
      fetchData();
    } catch (err) {
      alert('Error al eliminar anuncio.');
    }
  };

  const handleCreateCategory = async () => {
    const nombreCat = prompt('Ingrese el nombre de la nueva categoría:');
    if (!nombreCat || nombreCat.trim() === '') return;

    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.post(`${API_BASE_URL}/api/categorias`, { nombre: nombreCat }, config);
      alert(`Categoría "${nombreCat}" creada con éxito.`);
      
      const resCategorias = await axios.get(`${API_BASE_URL}/api/categorias`);
      setCategorias(Array.isArray(resCategorias.data) ? resCategorias.data : []);

      setFormData(prev => ({ ...prev, categoria: res.data.nombre, subcategoria_id: '' }));
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || 'Error al crear la categoría');
    }
  };

  const handleDeleteCategory = async (id, nombre) => {
    if (!window.confirm(`¿Seguro que deseas eliminar la categoría "${nombre}"? Se borrarán sus subcategorías y los productos de esta categoría quedarán sin clasificar.`)) return;
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.delete(`${API_BASE_URL}/api/categorias/${id}`, config);
      alert('Categoría eliminada con éxito.');
      
      const resCategorias = await axios.get(`${API_BASE_URL}/api/categorias`);
      setCategorias(Array.isArray(resCategorias.data) ? resCategorias.data : []);
      fetchData();
    } catch (err) {
      alert('Error al eliminar categoría: ' + (err.response?.data?.message || err.message));
    }
  };


  const handleCreateSubcategory = async () => {
    const selectedCategoryObj = categorias.find(c => c.nombre === formData.categoria);
    if (!selectedCategoryObj) {
      alert('Por favor, seleccione una categoría principal primero.');
      return;
    }

    const nombreSub = prompt(`Ingrese el nombre de la nueva subcategoría para "${selectedCategoryObj.nombre}":`);
    if (!nombreSub || nombreSub.trim() === '') return;

    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const res = await axios.post(`${API_BASE_URL}/api/subcategorias`, { 
        nombre: nombreSub,
        categoria_id: selectedCategoryObj.id
      }, config);
      alert(`Subcategoría "${nombreSub}" creada con éxito.`);
      
      const resSubcategorias = await axios.get(`${API_BASE_URL}/api/subcategorias`);
      setSubcategorias(Array.isArray(resSubcategorias.data) ? resSubcategorias.data : []);

      setFormData(prev => ({ ...prev, subcategoria_id: res.data.id }));
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || 'Error al crear la subcategoría');
    }
  };

  useEffect(() => {
    if (!token) {
      navigate('/acceso-privado-purrfect');
    } else {
      fetchData();
    }
  }, [token, navigate]);

  const handleUpdateEstado = async (id, nuevoEstado) => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.put(`${API_BASE_URL}/api/pedidos/${id}/estado`, { estado: nuevoEstado }, config);
      fetchData();
    } catch (error) {
      alert('Error al actualizar estado del pedido');
    }
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const config = { 
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        } 
      };

      const data = new FormData();
      data.append('nombre', formData.nombre);
      data.append('categoria', formData.categoria);
      data.append('subcategoria_id', formData.subcategoria_id || '');
      data.append('precio', formData.precio);
      data.append('stock', formData.stock);
      data.append('descripcion', formData.descripcion || '');
      data.append('en_oferta', formData.en_oferta ? 1 : 0);
      data.append('porcentaje_descuento', formData.en_oferta ? (parseInt(formData.porcentaje_descuento, 10) || 0) : 0);
      
      if (imageFile) {
        data.append('imagen', imageFile);
      } else if (editingProduct) {
        data.append('imagen_url', formData.imagen_url || '');
      }

      if (editingProduct) {
        await axios.put(`${API_BASE_URL}/api/productos/${editingProduct.id}`, data, config);
        alert('¡Producto actualizado con éxito!');
      } else {
        await axios.post(`${API_BASE_URL}/api/productos`, data, config);
        alert('¡Producto creado con éxito!');
      }

      setFormData({ 
        nombre: '', 
        categoria: '', 
        subcategoria_id: '', 
        precio: '', 
        stock: '', 
        descripcion: '', 
        imagen_url: '',
        en_oferta: false,
        porcentaje_descuento: 0 
      });
      setEditingProduct(null);
      setImageFile(null);
      e.target.reset();
      fetchData();
    } catch (error) {
      console.error(error);
      alert(`Error al ${editingProduct ? 'actualizar' : 'crear'} producto. Verifica los campos y la sesión.`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleStartEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      nombre: product.nombre,
      categoria: product.categoria,
      subcategoria_id: product.subcategoria_id || '',
      precio: product.precio,
      stock: product.stock,
      descripcion: product.descripcion || '',
      imagen_url: product.imagen_url || '',
      en_oferta: product.en_oferta === 1 || product.en_oferta === true,
      porcentaje_descuento: product.porcentaje_descuento || 0
    });
    
    const formElement = document.querySelector('.admin-form-panel');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleCancelEdit = () => {
    setEditingProduct(null);
    setFormData({
      nombre: '',
      categoria: '',
      subcategoria_id: '',
      precio: '',
      stock: '',
      descripcion: '',
      imagen_url: '',
      en_oferta: false,
      porcentaje_descuento: 0
    });
    setImageFile(null);
  };

  const handleDeleteProduct = async (id, nombre) => {
    if (window.confirm(`¿Estás seguro de desactivar/eliminar el producto "${nombre}"?`)) {
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        await axios.delete(`${API_BASE_URL}/api/productos/${id}`, config);
        alert('Producto desactivado exitosamente.');
        fetchData();
      } catch (error) {
        console.error('Error deleting product:', error);
        alert('Error al dehabilitar el producto.');
      }
    }
  };

  const handleDeletePedido = async (id) => {
    if (window.confirm(`¿Estás seguro de eliminar permanentemente el pedido #${id}?`)) {
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        await axios.delete(`${API_BASE_URL}/api/pedidos/${id}`, config);
        alert('Pedido eliminado exitosamente.');
        fetchData();
      } catch (error) {
        console.error('Error deleting order:', error);
        alert('Error al eliminar el pedido.');
      }
    }
  };

  const handleDeleteSoporte = async (id, nombreCliente) => {
    if (window.confirm(`¿Estás seguro de eliminar permanentemente la consulta de "${nombreCliente}"?`)) {
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        await axios.delete(`${API_BASE_URL}/api/soporte/${id}`, config);
        alert('Mensaje de soporte eliminado exitosamente.');
        fetchData();
      } catch (error) {
        console.error('Error deleting support message:', error);
        alert('Error al eliminar el mensaje.');
      }
    }
  };

  const handleToggleRespondido = async (id, respondido) => {
    try {
      const config = { headers: { Authorization: `Bearer ${token}` } };
      await axios.patch(`${API_BASE_URL}/api/soporte/${id}/respondido`, { respondido }, config);
      fetchData();
    } catch (error) {
      console.error('Error updating support message:', error);
      alert('No se pudo actualizar el estado de la consulta.');
    }
  };

  const buildWhatsAppLink = (telefono, nombre, asunto) => {
    let n = String(telefono || '').replace(/\D/g, '').replace(/^0+/, '');
    if (!n) return null;
    if (n.length <= 10) n = '549' + n; // número local argentino sin código de país
    const texto = `Hola ${nombre}, te escribimos de Purrfect Print por tu consulta: "${asunto}". `;
    return `https://wa.me/${n}?text=${encodeURIComponent(texto)}`;
  };

  const buildMailLink = (m) => {
    const subject = `Re: ${m.asunto}`;
    const body = `Hola ${m.nombre},\n\nGracias por contactarte con Purrfect Print.\n\n\n\n--- Tu consulta original ---\n${m.mensaje}`;
    return `mailto:${m.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleSelectPedido = (id) => {
    setSelectedPedidos(prev => 
      prev.includes(id) ? prev.filter(pId => pId !== id) : [...prev, id]
    );
  };

  const handleSelectAllPedidos = (e) => {
    if (e.target.checked) {
      setSelectedPedidos(pedidos.map(p => p.id));
    } else {
      setSelectedPedidos([]);
    }
  };

  const handleDeleteSelectedPedidos = async () => {
    if (selectedPedidos.length === 0) return;
    if (window.confirm(`¿Estás seguro de eliminar permanentemente los ${selectedPedidos.length} pedidos seleccionados?`)) {
      setActionLoading(true);
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        await Promise.all(
          selectedPedidos.map(id => axios.delete(`${API_BASE_URL}/api/pedidos/${id}`, config))
        );
        alert('Pedidos seleccionados eliminados exitosamente.');
        setSelectedPedidos([]);
        fetchData();
      } catch (error) {
        console.error('Error deleting selected orders:', error);
        alert('Hubo un error al eliminar algunos de los pedidos.');
        fetchData();
      } finally {
        setActionLoading(false);
      }
    }
  };

  const handleSelectSoporte = (id) => {
    setSelectedSoportes(prev => 
      prev.includes(id) ? prev.filter(sId => sId !== id) : [...prev, id]
    );
  };

  const handleSelectAllSoportes = (e) => {
    if (e.target.checked) {
      setSelectedSoportes(soporteMensajes.map(s => s.id));
    } else {
      setSelectedSoportes([]);
    }
  };

  const handleDeleteSelectedSoportes = async () => {
    if (selectedSoportes.length === 0) return;
    if (window.confirm(`¿Estás seguro de eliminar permanentemente las ${selectedSoportes.length} consultas seleccionadas?`)) {
      setActionLoading(true);
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        await Promise.all(
          selectedSoportes.map(id => axios.delete(`${API_BASE_URL}/api/soporte/${id}`, config))
        );
        alert('Mensajes de soporte seleccionados eliminados exitosamente.');
        setSelectedSoportes([]);
        fetchData();
      } catch (error) {
        console.error('Error deleting selected support messages:', error);
        alert('Hubo un error al eliminar algunos mensajes.');
        fetchData();
      } finally {
        setActionLoading(false);
      }
    }
  };

  const handleSelectProducto = (id) => {
    setSelectedProductos(prev => 
      prev.includes(id) ? prev.filter(pId => pId !== id) : [...prev, id]
    );
  };

  const handleSelectAllProductos = (e) => {
    if (e.target.checked) {
      setSelectedProductos(productos.map(p => p.id));
    } else {
      setSelectedProductos([]);
    }
  };

  const handleDeleteSelectedProductos = async () => {
    if (selectedProductos.length === 0) return;
    if (window.confirm(`¿Estás seguro de desactivar/eliminar los ${selectedProductos.length} productos seleccionados?`)) {
      setActionLoading(true);
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        await Promise.all(
          selectedProductos.map(id => axios.delete(`${API_BASE_URL}/api/productos/${id}`, config))
        );
        alert('Productos seleccionados desactivados exitosamente.');
        setSelectedProductos([]);
        fetchData();
      } catch (error) {
        console.error('Error deleting selected products:', error);
        alert('Hubo un error al dehabilitar algunos de los productos.');
        fetchData();
      } finally {
        setActionLoading(false);
      }
    }
  };

  const safePedidos = Array.isArray(pedidos) ? pedidos : [];
  const pendingOrders = safePedidos.filter(p => p?.estado === 'Pendiente').length;
  const unreadSoporte = soporteMensajes.filter(m => !m.respondido).length;
  const totalSales = safePedidos.reduce((acc, curr) => acc + (parseFloat(curr?.total) || 0), 0);

  const tabs = [
    { id: 'pedidos', label: 'Pedidos', badge: pendingOrders > 0 ? `${pendingOrders} pend.` : safePedidos.length },
    { id: 'productos', label: 'Productos', badge: productos.length },
    { id: 'categorias', label: 'Categorías', badge: categorias.length },
    { id: 'marketing', label: 'Promos y Anuncios', badge: promos.length + anuncios.length },
    { id: 'soporte', label: 'Soporte', badge: unreadSoporte > 0 ? `${unreadSoporte} nuevas` : soporteMensajes.length, alert: unreadSoporte > 0 },
    { id: 'quienes', label: 'Quiénes Somos', badge: null },
  ];

  return (
    <div className="admin-page-container">
      <div className="admin-layout-wrapper">
        
        {/* Header */}
        <header className="admin-header">
          <div className="admin-header-title">
            <h1>Panel de Operaciones</h1>
            <p>Purrfect Print — Consola de Mando</p>
          </div>
          
          <div className="admin-session-box">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-black text-xs border border-primary/20">
                {adminUser.substring(0, 2).toUpperCase()}
              </div>
              <div className="session-info">
                <span className="session-label">SESIÓN ACTIVA</span>
                <span className="session-user">{adminUser}</span>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="btn-logout-admin"
              title="Cerrar Sesión Segura"
            >
              <LogOut size={14} />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </header>

        {/* KPIs Section */}
        <section className="admin-kpis-grid">
          <div className="kpi-card sales-card">
            <div className="kpi-card-info">
              <h3>Ventas Totales</h3>
              <p className="kpi-value">${totalSales.toFixed(2)}</p>
            </div>
            <div className="kpi-icon-container">
              <BarChart3 size={28} />
            </div>
          </div>
          
          <div className="kpi-card pending-card">
            <div className="kpi-card-info">
              <h3>Pedidos Pendientes</h3>
              <p className="kpi-value">{pendingOrders}</p>
            </div>
            <div className="kpi-icon-container">
              <Clock size={28} />
            </div>
          </div>
          
          <div className="kpi-card active-card">
            <div className="kpi-card-info">
              <h3>Catálogo</h3>
              <p className="kpi-value">{productos.length}</p>
            </div>
            <div className="kpi-icon-container">
              <Package size={28} />
            </div>
          </div>
        </section>

        {/* Navegación por pestañas */}
        <nav className="admin-tabs-bar" aria-label="Secciones del panel">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`admin-tab-btn ${activeTab === t.id ? 'active' : ''}`}
            >
              <span>{t.label}</span>
              {t.badge !== null && (
                <span className={`admin-tab-badge ${t.alert ? 'alert' : ''}`}>{t.badge}</span>
              )}
            </button>
          ))}
        </nav>

        {/* Main Workspace Layout — una sección cómoda a la vez */}
        <div className={`admin-tab-stage ${activeTab === 'productos' || activeTab === 'marketing' ? 'split' : 'single'}`}>
          {activeTab === 'pedidos' && (
            <section className="admin-orders-panel">
              <div className="panel-header">
                <div className="flex items-center gap-3">
                  <h3>Registro de Pedidos</h3>
                  {selectedPedidos.length > 0 && (
                    <button 
                      onClick={handleDeleteSelectedPedidos}
                      className="btn-delete-selected"
                      title="Eliminar seleccionados"
                    >
                      <Trash2 size={12} />
                      <span>Eliminar ({selectedPedidos.length})</span>
                    </button>
                  )}
                </div>
                <span className="text-[10px] font-black uppercase text-outline tracking-wider">
                  {pedidos.length} Pedidos en total
                </span>
              </div>
              <div className="orders-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th style={{ width: '40px', textAlign: 'center' }}>
                        <input 
                          type="checkbox"
                          checked={pedidos.length > 0 && selectedPedidos.length === pedidos.length}
                          onChange={handleSelectAllPedidos}
                          className="admin-checkbox"
                        />
                      </th>
                      <th style={{ width: '90px' }}>ID PEDIDO</th>
                      <th>CLIENTE / DESTINO</th>
                      <th>PRODUCTOS COMPRADOS</th>
                      <th style={{ width: '160px' }}>ESTADO DE IMPRESIÓN</th>
                      <th style={{ width: '120px', textAlign: 'right' }}>VALOR NETO</th>
                      <th style={{ width: '140px', textAlign: 'center' }}>ACCIONES</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pedidos.map((row) => (
                      <tr key={row.id}>
                        <td style={{ textAlign: 'center' }}>
                          <input 
                            type="checkbox"
                            checked={selectedPedidos.includes(row.id)}
                            onChange={() => handleSelectPedido(row.id)}
                            className="admin-checkbox"
                          />
                        </td>
                        <td>
                          <span className="order-id-label">#{row.id}</span>
                        </td>
                        <td>
                          <div className="client-name-bold">{row.nombre_cliente}</div>
                          <div className="client-contact-info">
                            <span>{row.telefono_cliente}</span>
                            <span style={{ margin: '0 8px', color: '#cbd5e1' }}>|</span>
                            <span>{row.direccion_envio}</span>
                          </div>
                        </td>
                        <td>
                          {Array.isArray(row.items) && row.items.length > 0 ? (
                            <ul style={{ margin: 0, paddingLeft: '1rem', fontSize: '0.82rem', color: '#4A3F6B' }}>
                              {row.items.map((it, i) => (
                                <li key={i} style={{ marginBottom: '2px' }}>
                                  <strong>{it.cantidad}×</strong> {it.nombre}{' '}
                                  <span style={{ color: '#64748B' }}>
                                    (${parseFloat(it.precio_unitario).toLocaleString('es-AR', { minimumFractionDigits: 2 })})
                                  </span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <span style={{ fontSize: '0.8rem', color: '#94A3B8', fontStyle: 'italic' }}>
                              Sin detalle registrado
                            </span>
                          )}
                        </td>
                        <td>
                          <select 
                            className={`badge-status ${row.estado.toLowerCase()}`}
                            value={row.estado}
                            onChange={(e) => handleUpdateEstado(row.id, e.target.value)}
                          >
                            <option value="Pendiente">Pendiente</option>
                            <option value="Preparando">Preparando</option>
                            <option value="Enviado">Enviado</option>
                            <option value="Entregado">Entregado</option>
                          </select>
                        </td>
                        <td className="order-pricing-cell">
                          ${parseFloat(row.total).toFixed(2)}
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <button
                              type="button"
                              onClick={() => generateReceiptPdf(row)}
                              title="Descargar recibo PDF"
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                background: '#4A3F6B',
                                color: '#FFFFFF',
                                border: 'none',
                                borderRadius: '8px',
                                padding: '6px 10px',
                                fontSize: '0.74rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                              }}
                            >
                              <FileText size={14} />
                              <span>PDF</span>
                            </button>
                            <button 
                              onClick={() => handleDeletePedido(row.id)}
                              className="btn-delete-product"
                              title="Eliminar pedido"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {pedidos.length === 0 && (
                      <tr>
                        <td colSpan="7" className="no-data-msg">
                          No se han registrado pedidos en el sistema.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Consultas de Soporte */}
          {activeTab === 'soporte' && (
            <section className="admin-orders-panel">
              <div className="panel-header">
                <div className="flex items-center gap-3">
                  <h3>Consultas de Soporte</h3>
                  {selectedSoportes.length > 0 && (
                    <button onClick={handleDeleteSelectedSoportes} className="btn-delete-selected" title="Eliminar seleccionados">
                      <Trash2 size={12} />
                      <span>Eliminar ({selectedSoportes.length})</span>
                    </button>
                  )}
                </div>
                <span className="text-[10px] font-black uppercase text-outline tracking-wider">
                  {soporteMensajes.filter(m => !m.respondido).length} sin responder de {soporteMensajes.length}
                </span>
              </div>
              <div className="orders-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th style={{ width: '40px', textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          checked={soporteMensajes.length > 0 && selectedSoportes.length === soporteMensajes.length}
                          onChange={handleSelectAllSoportes}
                          className="admin-checkbox"
                        />
                      </th>
                      <th>CLIENTE / CONTACTO</th>
                      <th>CONSULTA</th>
                      <th style={{ width: '190px' }}>RESPONDER</th>
                      <th style={{ width: '50px', textAlign: 'center' }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {soporteMensajes.map((m) => {
                      const waLink = buildWhatsAppLink(m.telefono, m.nombre, m.asunto);
                      const linkStyle = { display: 'inline-block', padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, textDecoration: 'none', color: '#fff' };
                      return (
                        <tr key={m.id} style={m.respondido ? { opacity: 0.6 } : undefined}>
                          <td style={{ textAlign: 'center' }}>
                            <input
                              type="checkbox"
                              checked={selectedSoportes.includes(m.id)}
                              onChange={() => handleSelectSoporte(m.id)}
                              className="admin-checkbox"
                            />
                          </td>
                          <td>
                            <div className="client-name-bold">{m.nombre}</div>
                            <div className="client-contact-info">
                              <div>{m.email}</div>
                              <div>{m.telefono || 'Sin teléfono'}</div>
                              <div style={{ fontSize: '0.7rem', color: '#94A3B8' }}>
                                {m.created_at ? new Date(m.created_at).toLocaleString('es-AR') : ''}
                              </div>
                            </div>
                          </td>
                          <td>
                            <div style={{ fontWeight: 700 }}>{m.asunto}</div>
                            <div style={{ fontSize: '0.8rem', color: '#475569', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{m.mensaje}</div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-start' }}>
                              <a href={buildMailLink(m)} onClick={() => handleToggleRespondido(m.id, true)} style={{ ...linkStyle, background: '#3B82F6' }}>✉ Responder por correo</a>
                              {waLink && (
                                <a href={waLink} target="_blank" rel="noopener noreferrer" onClick={() => handleToggleRespondido(m.id, true)} style={{ ...linkStyle, background: '#16A34A' }}>💬 Responder por WhatsApp</a>
                              )}
                              <button
                                type="button"
                                onClick={() => handleToggleRespondido(m.id, !m.respondido)}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.72rem', fontWeight: 700, color: m.respondido ? '#16A34A' : '#F59E0B', padding: 0 }}
                              >
                                {m.respondido ? '✔ Respondido (deshacer)' : '○ Pendiente (marcar respondido)'}
                              </button>
                            </div>
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <button onClick={() => handleDeleteSoporte(m.id, m.nombre)} className="btn-delete-product" title="Eliminar consulta">
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {soporteMensajes.length === 0 && (
                      <tr>
                        <td colSpan="5" className="no-data-msg">No hay consultas de soporte.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Inventory List Panel */}
          {activeTab === 'productos' && (
            <section className="admin-inventory-panel">
              <div className="panel-header">
                <div className="flex items-center gap-3">
                  <h3>Inventario de Stock</h3>
                  {selectedProductos.length > 0 && (
                    <button 
                      onClick={handleDeleteSelectedProductos}
                      className="btn-delete-selected"
                      title="Eliminar seleccionados"
                    >
                      <Trash2 size={12} />
                      <span>Eliminar ({selectedProductos.length})</span>
                    </button>
                  )}
                </div>
                <span className="text-[10px] font-black uppercase text-outline tracking-wider">
                  {productos.length} Productos activos
                </span>
              </div>
              <div className="orders-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th style={{ width: '40px', textAlign: 'center' }}>
                        <input 
                          type="checkbox"
                          checked={productos.length > 0 && selectedProductos.length === productos.length}
                          onChange={handleSelectAllProductos}
                          className="admin-checkbox"
                        />
                      </th>
                      <th style={{ width: '60px' }}>ID</th>
                      <th style={{ width: '60px' }}>VISTA</th>
                      <th>NOMBRE DE ARTÍCULO</th>
                      <th>CATEGORÍA</th>
                      <th style={{ width: '130px' }}>CANTIDAD STOCK</th>
                      <th style={{ width: '110px', textAlign: 'right' }}>PRECIO UNIT.</th>
                      <th style={{ width: '70px', textAlign: 'center' }}>ACCIONES</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productos.map((product) => {
                      const imageUrl = product.imagen_url 
                        ? (product.imagen_url.startsWith('http') ? product.imagen_url : `${API_BASE_URL}${product.imagen_url}`)
                        : null;
                      const isLowStock = product.stock <= 5 && product.stock > 0;
                      const isOutOfStock = product.stock <= 0;

                      return (
                        <tr key={product.id}>
                          <td style={{ textAlign: 'center' }}>
                            <input 
                              type="checkbox"
                              checked={selectedProductos.includes(product.id)}
                              onChange={() => handleSelectProducto(product.id)}
                              className="admin-checkbox"
                            />
                          </td>
                          <td>
                            <span className="order-id-label">#{product.id}</span>
                          </td>
                          <td>
                            {imageUrl ? (
                              <img loading="lazy" src={imageUrl} alt={product.nombre} className="inventory-thumbnail" />
                            ) : (
                              <div className="thumbnail-placeholder">S/I</div>
                            )}
                          </td>
                          <td>
                            <div className="client-name-bold">{product.nombre}</div>
                          </td>
                          <td>
                            <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md">
                              {product.categoria} {product.subcategoria && `> ${product.subcategoria}`}
                            </span>
                          </td>
                          <td>
                            {isOutOfStock ? (
                              <span className="stock-warning-tag">Agotado</span>
                            ) : isLowStock ? (
                              <span className="stock-warning-tag">Crítico ({product.stock} un.)</span>
                            ) : (
                              <span className="stock-ok-tag">{product.stock} un.</span>
                            )}
                          </td>
                          <td className="order-pricing-cell">
                            ${parseFloat(product.precio).toFixed(2)}
                          </td>
                          <td style={{ textAlign: 'center' }}>
                            <div className="flex justify-center gap-2">
                              <button 
                                onClick={() => handleStartEdit(product)}
                                className="btn-edit-product"
                                title="Editar producto"
                                style={{
                                  background: 'transparent',
                                  border: 'none',
                                  color: 'var(--color-primary, #001F3F)',
                                  cursor: 'pointer',
                                  padding: '4px',
                                  transition: 'color 0.2s'
                                }}
                              >
                                <Edit size={16} />
                              </button>
                              <button 
                                onClick={() => handleDeleteProduct(product.id, product.nombre)}
                                className="btn-delete-product"
                                title="Desactivar producto"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {productos.length === 0 && (
                      <tr>
                        <td colSpan="8" className="no-data-msg">
                          No hay productos registrados en el catálogo.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* SECCIÓN ANUNCIOS */}
          {activeTab === 'marketing' && (
            <section className="admin-orders-panel">
              <div className="panel-header" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                <div className="flex items-center gap-3">
                  <UploadCloud className="text-[#FF851B]" size={24} />
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: '#001F3F' }}>Gestión de Anuncios Multimedia</h3>
                </div>
                <span className="text-[10px] font-black uppercase text-outline tracking-wider">
                  {anuncios.length} Activos
                </span>
              </div>
              <div style={{ padding: '0 1.5rem 1.5rem 1.5rem' }}>
                <p style={{ fontSize: '0.85rem', color: '#64748B', marginBottom: '1.5rem' }}>
                  Sube imágenes, GIFs o videos (max 50MB) que se mostrarán en la sección "Anuncios 📺" de la página principal.
                </p>
                <form onSubmit={handleUploadAnuncio} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                  <div className="file-upload-wrapper" style={{ padding: '2rem', border: '2px dashed #CBD5E1', borderRadius: '12px', background: '#FAFCFF' }}>
                    <input 
                      id="anuncioFileInput"
                      className="file-upload-input" 
                      type="file" 
                      accept="image/*,video/*" 
                      onChange={e => setFileAnuncio(e.target.files[0])}
                    />
                    <div className="file-upload-info">
                      <UploadCloud size={32} className="text-slate-400" />
                      <span style={{ fontSize: '0.95rem', marginTop: '0.75rem', fontWeight: '700' }}>Seleccionar anuncio o arrastrar aquí</span>
                      <span className="highlight">MP4, WEBM, GIF, PNG, JPG</span>
                    </div>
                    {fileAnuncio && (
                      <div className="file-name-preview" style={{ marginTop: '1rem', fontWeight: '700', color: '#001F3F' }}>
                        Archivo seleccionado: {fileAnuncio.name}
                      </div>
                    )}
                  </div>
                  <button
                    className="btn-submit-premium"
                    type="submit"
                    disabled={uploadAnuncioLoading}
                    style={{ background: '#7C3AEE', alignSelf: 'flex-start', padding: '10px 24px', fontSize: '0.9rem' }}
                  >
                    {uploadAnuncioLoading ? 'Subiendo...' : 'Publicar Anuncio'}
                  </button>
                </form>

                {/* Lista de anuncios */}
                <div style={{ borderTop: '2px dashed #E2E8F0', paddingTop: '1.5rem' }}>
                  <h3 style={{ fontSize: '0.95rem', fontWeight: '800', color: '#001F3F', marginBottom: '1rem' }}>
                    Anuncios Activos
                  </h3>
                  {anuncios.length === 0 ? (
                    <p style={{ fontSize: '0.85rem', color: '#94A3B8', fontStyle: 'italic', margin: 0 }}>
                      No hay anuncios publicados actualmente.
                    </p>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem' }}>
                      {anuncios.map(anuncio => (
                        <div key={anuncio.id} style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', border: '2px solid #E2E8F0', aspectRatio: '1/1', background: '#f8fafc', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                          {anuncio.tipo === 'video' ? (
                            <video src={`${API_BASE_URL}${anuncio.url_archivo}`} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            <img loading="lazy" src={`${API_BASE_URL}${anuncio.url_archivo}`} alt="Anuncio" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteAnuncio(anuncio.id)}
                            style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(255,255,255,0.95)', border: '1px solid #e2e8f0', color: '#EF4444', cursor: 'pointer', padding: '8px', borderRadius: '50%', boxShadow: '0 4px 10px rgba(0,0,0,0.15)', transition: 'transform 0.2s' }}
                            title="Eliminar Anuncio"
                            onMouseOver={e => e.currentTarget.style.transform = 'scale(1.1)'}
                            onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Formulario Publicar / Editar Artículo */}
          {activeTab === 'productos' && (
          <div className="admin-form-panel">
            <div className="form-title-box">
              {editingProduct ? (
                <Edit className="text-secondary" size={20} />
              ) : (
                <PlusCircle className="text-secondary" size={20} />
              )}
              <h2>{editingProduct ? 'Editar Artículo' : 'Publicar Artículo'}</h2>
            </div>
            
            <form className="space-y-5" onSubmit={handleSubmitProduct}>
              <div>
                <label className="form-label-tag">Nombre del Producto</label>
                <input 
                  className="form-input-premium" 
                  type="text" 
                  required 
                  placeholder="Ej. Taladro de Impacto 750W"
                  value={formData.nombre} 
                  onChange={e => setFormData({...formData, nombre: e.target.value})}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="form-label-tag">Categoría Principal *</label>
                  <div className="flex items-center gap-2">
                    <select 
                      className="form-input-premium flex-1" 
                      required 
                      value={formData.categoria} 
                      onChange={e => setFormData({...formData, categoria: e.target.value, subcategoria_id: ''})}
                    >
                      <option value="">Seleccionar...</option>
                      {categorias.map(cat => (
                        <option key={cat.id} value={cat.nombre}>{cat.nombre}</option>
                      ))}
                    </select>
                    <button 
                      type="button" 
                      onClick={handleCreateCategory} 
                      className="btn-create-category-trigger"
                      title="Crear Nueva Categoría"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label className="form-label-tag">Subcategoría</label>
                  <div className="flex items-center gap-2">
                    <select 
                      className="form-input-premium flex-1" 
                      disabled={!formData.categoria}
                      value={formData.subcategoria_id} 
                      onChange={e => setFormData({...formData, subcategoria_id: e.target.value})}
                    >
                      <option value="">Seleccionar...</option>
                      {categorias.find(c => c.nombre === formData.categoria) &&
                        subcategorias
                          .filter(s => s.categoria_id === categorias.find(c => c.nombre === formData.categoria).id)
                          .map(sub => (
                            <option key={sub.id} value={sub.id}>{sub.nombre}</option>
                          ))
                      }
                    </select>
                    <button 
                      type="button" 
                      disabled={!formData.categoria}
                      onClick={handleCreateSubcategory} 
                      className="btn-create-category-trigger"
                      title="Crear Nueva Subcategoría"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="form-label-tag">Precio ($) *</label>
                  <input 
                    className="form-input-premium" 
                    type="number" 
                    step="0.01"
                    min="0"
                    required 
                    placeholder="0.00"
                    value={formData.precio} 
                    onChange={e => setFormData({...formData, precio: e.target.value})}
                  />
                </div>

                <div>
                  <label className="form-label-tag">Cantidad Stock *</label>
                  <input 
                    className="form-input-premium" 
                    type="number" 
                    min="0"
                    required 
                    placeholder="Ej. 10"
                    value={formData.stock} 
                    onChange={e => setFormData({...formData, stock: e.target.value})}
                  />
                </div>
              </div>

              {/* Discount / Offer Options */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 bg-slate-50 p-3.5 border border-slate-100 rounded-lg">
                <div className="flex items-center gap-2.5 py-1">
                  <input 
                    id="en_oferta"
                    type="checkbox"
                    className="w-4 h-4 rounded text-secondary focus:ring-secondary accent-[#FF851B]"
                    checked={formData.en_oferta}
                    onChange={e => setFormData({...formData, en_oferta: e.target.checked})}
                  />
                  <label htmlFor="en_oferta" className="text-xs font-black uppercase text-slate-700 cursor-pointer select-none">
                    Producto en Oferta
                  </label>
                </div>

                <div>
                  <label className="form-label-tag">Descuento (%)</label>
                  <input 
                    className="form-input-premium" 
                    type="number" 
                    min="0"
                    max="100"
                    placeholder="0"
                    disabled={!formData.en_oferta}
                    value={formData.porcentaje_descuento} 
                    onChange={e => setFormData({...formData, porcentaje_descuento: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="form-label-tag">Descripción Técnica</label>
                <textarea 
                  className="form-input-premium textarea-premium" 
                  placeholder="Especificaciones, marca, potencia, materiales..."
                  value={formData.descripcion} 
                  onChange={e => setFormData({...formData, descripcion: e.target.value})}
                  rows="3"
                />
              </div>

              <div>
                <label className="form-label-tag">Imagen del Producto</label>
                <div className="file-upload-wrapper">
                  <input 
                    className="file-upload-input" 
                    type="file" 
                    accept="image/*" 
                    onChange={e => setImageFile(e.target.files[0])}
                  />
                  <div className="file-upload-info">
                    <UploadCloud size={24} className="text-slate-400" />
                    <span>Seleccionar archivo o arrastrar aquí</span>
                    <span className="highlight">PNG, JPG, WEBP de alta res.</span>
                  </div>
                  {imageFile && (
                    <div className="file-name-preview">
                      Archivo: {imageFile.name}
                    </div>
                  )}
                  {!imageFile && editingProduct && formData.imagen_url && (
                    <div className="file-name-preview">
                      Imagen actual: {formData.imagen_url.split('/').pop()}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  className="btn-submit-premium flex-1" 
                  type="submit"
                  disabled={actionLoading}
                >
                  {actionLoading 
                    ? 'Guardando Cambios...' 
                    : (editingProduct ? 'Guardar Cambios' : 'Publicar Producto')
                  }
                </button>
                {editingProduct && (
                  <button 
                    type="button"
                    onClick={handleCancelEdit}
                    className="btn-cancel-edit"
                    style={{
                      padding: '0.75rem 1.25rem',
                      border: '1.5px solid #cbd5e1',
                      borderRadius: '8px',
                      backgroundColor: '#ffffff',
                      color: '#475569',
                      fontSize: '0.85rem',
                      fontWeight: '800',
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>
          </div>
          )}

          {/* SECCIÓN GESTIÓN DE CATEGORÍAS */}
          {activeTab === 'categorias' && (
            <div className="admin-form-panel">
              <div className="form-title-box" style={{ marginBottom: '1rem' }}>
                <FolderHeart className="text-secondary" size={20} />
                <h2>Gestión de Categorías</h2>
              </div>
              <div style={{ background: '#FAFCFF', border: '2px solid #E2E8F0', borderRadius: '12px', padding: '1rem' }}>
                <p style={{ fontSize: '0.8rem', color: '#64748B', marginBottom: '0.75rem' }}>
                  Las categorías organizan el catálogo principal en el frontend. Si eliminas una, los productos asociados no se borran sino que quedan sin clasificar.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {categorias.map(cat => (
                    <div 
                      key={cat.id} 
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '6px', 
                        background: '#ffffff', 
                        border: '1.5px solid #CBD5E1', 
                        padding: '4px 10px', 
                        borderRadius: '20px',
                        fontSize: '0.82rem',
                        fontWeight: '700',
                        color: '#001F3F'
                      }}
                    >
                      <span>{cat.nombre}</span>
                      <button 
                        type="button" 
                        onClick={() => handleDeleteCategory(cat.id, cat.nombre)}
                        style={{ 
                          background: 'none', 
                          border: 'none', 
                          color: '#EF4444', 
                          cursor: 'pointer', 
                          fontWeight: '800', 
                          padding: '2px 4px',
                          fontSize: '0.9rem'
                        }}
                        title="Eliminar categoría"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  {categorias.length === 0 && (
                    <span style={{ fontSize: '0.82rem', color: '#94A3B8', fontStyle: 'italic' }}>
                      No hay categorías disponibles.
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SECCIÓN PROMOS */}
          {activeTab === 'marketing' && (
            <div className="admin-form-panel">
              <div className="form-title-box" style={{ marginBottom: '1rem' }}>
                <PlusCircle className="text-secondary" size={20} />
                <h2>Publicar Promociones (PROMO)</h2>
              </div>

              <form onSubmit={handleCreatePromos} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                {promoForms.map((promo, pi) => (
                  <div key={pi} style={{
                    border: '2px solid #E2E8F0',
                    borderRadius: '12px',
                    padding: '1.25rem',
                    background: '#FAFCFF',
                    position: 'relative'
                  }}>
                    {/* Botón quitar promo */}
                    {promoForms.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removePromoForm(pi)}
                        style={{
                          position: 'absolute', top: '10px', right: '10px',
                          background: 'none', border: 'none', color: '#EF4444',
                          cursor: 'pointer', fontWeight: '800', fontSize: '1rem', lineHeight: 1
                        }}
                        title="Eliminar esta promo"
                      >
                        ✕
                      </button>
                    )}

                    <div style={{ fontWeight: '800', fontSize: '0.75rem', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem' }}>
                      Promo {pi + 1}
                    </div>

                    {/* Título + Icono */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '0.75rem', marginBottom: '0.75rem' }}>
                      <div>
                        <label className="form-label-tag">Título de la Promo *</label>
                        <input
                          className="form-input-premium"
                          type="text"
                          required
                          placeholder="Ej. VUELTA A CLASES o SUPER COMBO"
                          value={promo.titulo}
                          onChange={e => updatePromoField(pi, 'titulo', e.target.value)}
                        />
                      </div>
                      <div style={{ minWidth: '80px' }}>
                        <label className="form-label-tag">Icono</label>
                        <input
                          className="form-input-premium"
                          type="text"
                          placeholder=""
                          value={promo.icono}
                          onChange={e => updatePromoField(pi, 'icono', e.target.value)}
                          style={{ textAlign: 'center', fontSize: '1.2rem' }}
                        />
                      </div>
                    </div>

                    {/* Precio */}
                    <div style={{ marginBottom: '0.75rem' }}>
                      <label className="form-label-tag">Precio total ($) *</label>
                      <input
                        className="form-input-premium"
                        type="number"
                        step="0.01"
                        required
                        placeholder="Ej. 5000"
                        value={promo.precio}
                        onChange={e => updatePromoField(pi, 'precio', e.target.value)}
                      />
                    </div>

                    {/* Productos de la promo */}
                    <div>
                      <label className="form-label-tag">Productos incluidos en la promo</label>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {promo.items.map((item, ii) => (
                          <div key={ii} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <input
                              className="form-input-premium"
                              type="text"
                              placeholder={`Producto ${ii + 1}: Ej. 12 Etiquetas Personalizadas`}
                              value={item.nombre}
                              onChange={e => updatePromoItem(pi, ii, e.target.value)}
                              style={{ margin: 0 }}
                            />
                            {promo.items.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeItemFromPromo(pi, ii)}
                                style={{
                                  background: 'none', border: '1.5px solid #FCA5A5',
                                  borderRadius: '6px', color: '#EF4444', cursor: 'pointer',
                                  padding: '6px 10px', flexShrink: 0, fontWeight: '700'
                                }}
                                title="Quitar producto"
                              >
                                ✕
                              </button>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* + Agregar producto */}
                      <button
                        type="button"
                        onClick={() => addItemToPromo(pi)}
                        style={{
                          marginTop: '0.5rem',
                          background: 'none',
                          border: '1.5px dashed #94A3B8',
                          borderRadius: '8px',
                          color: '#475569',
                          cursor: 'pointer',
                          padding: '6px 14px',
                          fontSize: '0.82rem',
                          fontWeight: '700',
                          width: '100%',
                          transition: 'all 0.2s'
                        }}
                      >
                        + Agregar producto a esta promo
                      </button>
                    </div>
                  </div>
                ))}

                {/* + Agregar otra promo */}
                <button
                  type="button"
                  onClick={addNewPromoForm}
                  style={{
                    background: 'none',
                    border: '2px dashed #CBD5E1',
                    borderRadius: '12px',
                    color: '#64748B',
                    cursor: 'pointer',
                    padding: '14px',
                    fontSize: '0.9rem',
                    fontWeight: '800',
                    width: '100%',
                    transition: 'all 0.2s',
                    letterSpacing: '0.02em'
                  }}
                >
                  + Agregar otra promo
                </button>

                {/* Botón publicar todo */}
                <button
                  className="btn-submit-premium"
                  type="submit"
                  style={{ background: '#FF851B' }}
                >
                  Publicar {promoForms.length > 1 ? `${promoForms.length} promos` : 'promo'} en la Web
                </button>
              </form>

              {/* Lista de Promos activas */}
              <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #F1F5F9' }}>
                <h3 style={{ fontSize: '0.9rem', fontWeight: '800', color: '#001F3F', marginBottom: '0.75rem' }}>
                  Promos Activas ({promos.length}):
                </h3>
                {promos.length === 0 ? (
                  <p style={{ fontSize: '0.85rem', color: '#94A3B8', fontStyle: 'italic', margin: 0 }}>
                    No hay promociones publicadas.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {promos.map(p => (
                      <div key={p.id} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '10px 14px', background: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0', gap: '0.5rem' }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: '800', fontSize: '0.9rem', color: '#001F3F' }}>
                            {p.titulo}
                          </div>
                          {p.descripcion && (
                            <div style={{ fontSize: '0.8rem', color: '#64748B', marginTop: '2px' }}>
                              {p.descripcion}
                            </div>
                          )}
                          <div style={{ fontSize: '0.85rem', fontWeight: '700', color: '#16A34A', marginTop: '2px' }}>
                            ${parseFloat(p.precio).toFixed(2)}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeletePromo(p.id)}
                          style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', padding: '6px', flexShrink: 0 }}
                          title="Eliminar Promo"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Editor de Página Quiénes Somos */}
          {activeTab === 'quienes' && (
            <div className="admin-orders-panel" style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.75rem' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Página "Quiénes Somos"</h2>
                  <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#64748B' }}>
                    Compatible con <strong>banner gigante superior</strong> a ancho completo e imagen secundaria.
                  </p>
                </div>
                <Link
                  to="/quienes-somos"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: '0.78rem', fontWeight: 700, color: '#4A3F6B', textDecoration: 'underline' }}
                >
                  Ver página →
                </Link>
              </div>

              <form onSubmit={handleSaveAbout} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label className="form-label-tag">Título principal</label>
                  <input
                    type="text"
                    className="form-input-premium"
                    required
                    value={aboutForm.titulo}
                    onChange={(e) => setAboutForm({ ...aboutForm, titulo: e.target.value })}
                    placeholder="Ej. Quiénes Somos"
                  />
                </div>

                <div>
                  <label className="form-label-tag">Subtítulo (aparece debajo del título o sobre el banner)</label>
                  <input
                    type="text"
                    className="form-input-premium"
                    value={aboutForm.subtitulo}
                    onChange={(e) => setAboutForm({ ...aboutForm, subtitulo: e.target.value })}
                    placeholder="Ej. Detalles únicos y personalizados hechos a mano con mucho amor."
                  />
                </div>

                <div>
                  <label className="form-label-tag">Descripción / Historia (cada salto de línea crea un párrafo)</label>
                  <textarea
                    className="form-input-premium"
                    rows={6}
                    value={aboutForm.contenido}
                    onChange={(e) => setAboutForm({ ...aboutForm, contenido: e.target.value })}
                    placeholder="Contá la historia de Purrfect Print, qué productos realizan y cómo trabajan..."
                  />
                </div>

                <div style={{ padding: '0.9rem', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px' }}>
                  <label className="form-label-tag" style={{ display: 'block', marginBottom: '4px' }}>
                    Banner Gigante Superior (ancho completo arriba de la página)
                  </label>
                  <p style={{ margin: '0 0 8px', fontSize: '0.76rem', color: '#64748B' }}>
                    Recomendado: imagen panorámica horizontal (ej. 1920 × 600 px, máx. 10 MB — JPG, PNG, WEBP, AVIF o GIF). Se optimiza automáticamente hasta 2400 px de ancho.
                  </p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      setAboutBannerFile(e.target.files[0] || null);
                      setRemoveAboutBanner(false);
                    }}
                  />
                  {aboutForm.banner_url && !removeAboutBanner && (
                    <div style={{ marginTop: '10px' }}>
                      <img
                        src={`${API_BASE_URL}${aboutForm.banner_url}`}
                        alt="Banner actual"
                        style={{ width: '100%', maxHeight: '140px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #E2E8F0', display: 'block' }}
                      />
                      <button
                        type="button"
                        onClick={() => { setRemoveAboutBanner(true); setAboutBannerFile(null); }}
                        style={{ marginTop: '6px', background: 'none', border: 'none', color: '#DC2626', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                      >
                        × Quitar banner actual
                      </button>
                    </div>
                  )}
                </div>

                <div style={{ padding: '0.9rem', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '10px' }}>
                  <label className="form-label-tag" style={{ display: 'block', marginBottom: '4px' }}>
                    Imagen Secundaria (opcional, aparece junto al texto)
                  </label>
                  <p style={{ margin: '0 0 8px', fontSize: '0.76rem', color: '#64748B' }}>
                    Recomendado: foto del taller, productos o equipo (ej. 1200 × 900 px, máx. 10 MB).
                  </p>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      setAboutImageFile(e.target.files[0] || null);
                      setRemoveAboutImage(false);
                    }}
                  />
                  {aboutForm.imagen_url && !removeAboutImage && (
                    <div style={{ marginTop: '10px' }}>
                      <img
                        src={`${API_BASE_URL}${aboutForm.imagen_url}`}
                        alt="Imagen actual"
                        style={{ width: '180px', maxHeight: '140px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #E2E8F0', display: 'block' }}
                      />
                      <button
                        type="button"
                        onClick={() => { setRemoveAboutImage(true); setAboutImageFile(null); }}
                        style={{ marginTop: '6px', background: 'none', border: 'none', color: '#DC2626', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                      >
                        × Quitar imagen actual
                      </button>
                    </div>
                  )}
                </div>

                <button type="submit" className="btn-submit-premium" disabled={aboutSaving}>
                  {aboutSaving ? 'Guardando...' : 'Guardar Quiénes Somos'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

