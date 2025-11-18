"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Header from "@/components/Header";
import { Pencil, Trash2, Image as ImageIcon, Save, X } from "lucide-react";

export default function GestionInventarioPage() {
  const [productos, setProductos] = useState([]);
  const [editando, setEditando] = useState(null);
  const [formData, setFormData] = useState({ nombre: "", precio: "", descripcion: "", stock: "" });
  const [mantenerFoto, setMantenerFoto] = useState(true);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [message, setMessage] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [productoAEliminar, setProductoAEliminar] = useState(null);

  useEffect(() => { fetchProductos(); }, []);

  const fetchProductos = async () => {
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      setProductos(data);
    } catch (error) {
      console.error("Error cargando productos:", error);
    }
  };

  const handleEdit = (producto) => {
    setEditando(producto._id);
    setFormData({ nombre: producto.nombre, precio: producto.precio, descripcion: producto.descripcion, stock: producto.stock });
    setPreview(producto.foto);
    setMantenerFoto(true);
  };

  const handleCancel = () => {
    setEditando(null);
    setFormData({ nombre: "", precio: "", descripcion: "", stock: "" });
    setFile(null);
    setPreview(null);
  };

  const handleChange = (e) => {
    let { name, value } = e.target;
    if ((name === "precio" || name === "stock") && value < 0) value = 0;
    setFormData({ ...formData, [name]: value });
  };

  const handleUpdate = async (id) => {
    try {
      const data = new FormData();
      Object.entries(formData).forEach(([key, val]) => data.append(key, val));
      data.append("mantenerFoto", mantenerFoto.toString());
      if (!mantenerFoto && file) data.append("foto", file);

      const res = await fetch(`/api/products/${id}`, { method: "PUT", body: data });
      const result = await res.json();

      if (res.ok) {
        setMessage("Producto actualizado correctamente");
        await fetchProductos();
        handleCancel();
      } else setMessage(result.error || "Error al actualizar");
    } catch {
      setMessage("Error de conexión");
    }
  };

  const handleDeleteClick = (producto) => {
    setProductoAEliminar(producto);
    setShowModal(true);
  };

  const confirmarEliminacion = async () => {
    if (!productoAEliminar) return;
    try {
      const res = await fetch(`/api/products/${productoAEliminar._id}`, { method: "DELETE" });
      if (res.ok) {
        setProductos(productos.filter((p) => p._id !== productoAEliminar._id));
        setMessage("Producto eliminado");
      } else {
        const result = await res.json();
        setMessage(result.error || "Error al eliminar");
      }
    } finally {
      setShowModal(false);
      setProductoAEliminar(null);
    }
  };

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (f) {
      setFile(f);
      setPreview(URL.createObjectURL(f));
      setMantenerFoto(false);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const f = e.dataTransfer.files[0];
    if (f) {
      setFile(f);
      setPreview(URL.createObjectURL(f));
      setMantenerFoto(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-200 to-gray-300 pt-24 pb-16 px-6">
      <Header />

      {/* CONTENEDOR GENERAL */}
      <div className="max-w-7xl mx-auto grid grid-cols-12 gap-6 mt-6">

        {/* PANEL LATERAL */}
        <aside className="col-span-12 md:col-span-3 bg-white shadow-xl rounded-xl p-6 border border-gray-100">
          <h2 className="text-xl font-bold text-yellow-700 mb-4 text-center">Panel de Inventario</h2>

          <p className="text-sm text-gray-600 mb-4 text-center">
            Selecciona un producto para editar o gestionar.
          </p>

          <div className="flex flex-col gap-2 text-sm text-gray-700">
            <p>Total de productos: <b>{productos.length}</b></p>
            <p>Categorías: <b>—</b></p>
            <p>Última actualización: <b>Hoy</b></p>
          </div>
        </aside>

        {/* LISTA DE TARJETAS */}
        <section className="col-span-12 md:col-span-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {productos.length === 0 ? (
            <p className="col-span-full text-center text-gray-600">No hay productos registrados</p>
          ) : (
            productos.map((p) => (
              <motion.div
                key={p._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-lg p-5 border border-gray-200 hover:shadow-xl transition cursor-pointer relative"
              >
                <img src={p.foto} className="w-full h-40 object-cover rounded-xl mb-4" />

                <h3 className="text-lg font-bold text-gray-800 truncate">{p.nombre}</h3>
                <p className="text-sm text-gray-500 line-clamp-2">{p.descripcion}</p>

                <div className="mt-3 flex justify-between items-center">
                  <span className="text-yellow-600 font-semibold text-lg">${p.precio}</span>
                  <span className="text-sm text-gray-600">Stock: {p.stock}</span>
                </div>

                <div className="flex justify-between mt-4">
                  <button onClick={() => handleEdit(p)} className="flex items-center gap-1 bg-yellow-600 text-white px-3 py-1 rounded-lg text-xs">
                    <Pencil size={14} /> Editar
                  </button>

                  <button onClick={() => handleDeleteClick(p)} className="flex items-center gap-1 bg-red-600 text-white px-3 py-1 rounded-lg text-xs">
                    <Trash2 size={14} /> Eliminar
                  </button>
                </div>

                {/* PANEL DE EDICIÓN */}
                {editando === p._id && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 bg-gray-50 p-4 rounded-xl border border-gray-300"
                  >
                    <input name="nombre" value={formData.nombre} onChange={handleChange} placeholder="Nombre" className="w-full text-sm p-2 border rounded mb-2" />
                    <textarea name="descripcion" value={formData.descripcion} onChange={handleChange} placeholder="Descripción" className="w-full text-sm p-2 border rounded mb-2"></textarea>

                    <div className="flex gap-2 mb-2">
                      <input type="number" name="precio" value={formData.precio} onChange={handleChange} className="w-full text-sm p-2 border rounded" placeholder="Precio" />
                      <input type="number" name="stock" value={formData.stock} onChange={handleChange} className="w-full text-sm p-2 border rounded" placeholder="Stock" />
                    </div>

                    <div
                      onDragEnter={handleDrag}
                      onDragLeave={handleDrag}
                      onDragOver={handleDrag}
                      onDrop={handleDrop}
                      className={`border-2 border-dashed rounded-lg p-3 text-center text-xs cursor-pointer ${dragActive ? "border-yellow-500 bg-yellow-50" : "border-gray-400"}`}
                    >
                      <input type="file" accept="image/*" onChange={handleFileChange} className="opacity-0 absolute inset-0 cursor-pointer" />
                      <ImageIcon className="w-5 h-5 mx-auto mb-1 text-yellow-600" />
                      {file ? file.name : "Subir nueva imagen"}
                    </div>

                    {preview && <img src={preview} className="w-20 h-20 object-cover mx-auto mt-2 rounded-lg" />}

                    <div className="flex justify-between mt-4">
                      <button onClick={() => handleUpdate(p._id)} className="bg-green-600 text-white px-3 py-1 rounded-lg text-xs flex items-center gap-1">
                        <Save size={14} /> Guardar
                      </button>
                      <button onClick={handleCancel} className="bg-gray-500 text-white px-3 py-1 rounded-lg text-xs flex items-center gap-1">
                        <X size={14} /> Cancelar
                      </button>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))
          )}
        </section>
      </div>

      {/* MODAL */}
      <AnimatePresence>
        {showModal && (
          <motion.div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="bg-white p-6 rounded-xl shadow-xl w-80 text-center" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8 }}>
              <h2 className="font-semibold text-lg mb-3">¿Eliminar producto?</h2>
              <p className="text-sm text-gray-600 mb-4">Esta acción no se puede deshacer.</p>

              <div className="flex justify-center gap-3">
                <button onClick={confirmarEliminacion} className="bg-red-600 text-white px-4 py-1.5 rounded-lg text-sm">Sí, eliminar</button>
                <button onClick={() => setShowModal(false)} className="bg-gray-400 text-white px-4 py-1.5 rounded-lg text-sm">Cancelar</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}