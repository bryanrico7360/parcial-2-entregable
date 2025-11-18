// Nuevo diseño completamente distinto para VentaProductosPage
"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Header from "@/components/Header";

export default function VentaProductosPage() {
  const [productos, setProductos] = useState([]);
  const [seleccion, setSeleccion] = useState({});
  const [message, setMessage] = useState("");
  const [cliente, setCliente] = useState("");

  useEffect(() => {
    const fetchProductos = async () => {
      try {
        const res = await fetch("/api/products");
        const data = await res.json();
        if (res.ok) setProductos(data);
        else setMessage("❌ Error cargando productos");
      } catch (error) {
        console.error(error);
        setMessage("❌ Error de conexión");
      }
    };
    fetchProductos();
  }, []);

  const handleCantidadChange = (id, cantidad) => {
    setSeleccion((prev) => ({
      ...prev,
      [id]: cantidad,
    }));
  };

  const handleVenta = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!cliente.trim()) {
      setMessage("⚠️ Ingresa el nombre del cliente");
      return;
    }

    const items = Object.entries(seleccion)
      .filter(([_, cantidad]) => cantidad > 0)
      .map(([productId, cantidad]) => ({
        productId,
        cantidad: parseInt(cantidad),
      }));

    if (items.length === 0) {
      setMessage("⚠️ Selecciona al menos un producto");
      return;
    }

    try {
      const res = await fetch("/api/ventas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, cliente }),
      });

      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        window.open(url);
        setMessage("✅ Venta realizada y factura generada");
        setSeleccion({});
        setCliente("");
      } else {
        const result = await res.json();
        setMessage(result.error || "❌ Error al generar la venta");
      }
    } catch (error) {
      console.error(error);
      setMessage("❌ Error de conexión con el servidor");
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 pt-28 px-6 pb-12 flex flex-col items-center">
      <Header showBack={true} />

      {/* CARD PRINCIPAL TOTALMENTE NUEVA */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-white w-full max-w-5xl rounded-3xl shadow-xl border overflow-hidden"
      >
        {/* HEADER AMARILLO */}
        <div className="bg-yellow-500 text-white py-6 px-10 border-b">
          <h1 className="text-3xl font-extrabold tracking-wide">Venta de Productos</h1>
          <p className="text-sm opacity-90">Selecciona los artículos y genera una factura automática.</p>
        </div>

        {/* CONTENIDO DIVIDIDO */}
        <div className="grid grid-cols-1 lg:grid-cols-3">

          {/* PANEL IZQUIERDO */}
          <div className="bg-yellow-50 p-6 border-r flex flex-col justify-between">
            <div className="space-y-4">
              <label className="font-semibold text-gray-700">Nombre del Cliente</label>
              <input
                type="text"
                placeholder="Ej: Carlos Pérez"
                value={cliente}
                onChange={(e) => setCliente(e.target.value)}
                className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-yellow-400 outline-none"
              />
            </div>

            {message && (
              <p className="mt-6 bg-yellow-100 p-3 text-yellow-700 border border-yellow-400 rounded-lg font-semibold text-center">
                {message}
              </p>
            )}

            <motion.button
              type="submit"
              onClick={handleVenta}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="mt-6 w-full py-3 rounded-xl bg-yellow-600 hover:bg-yellow-700 text-white font-bold shadow-md cursor-pointer"
            >
              Generar Venta y Factura
            </motion.button>
          </div>

          {/* LISTA DE PRODUCTOS GRID */}
          <div className="col-span-2 p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {productos.map((p) => (
                <motion.div
                  key={p._id}
                  whileHover={{ scale: 1.02 }}
                  className="bg-white rounded-xl shadow-md border hover:shadow-lg transition p-4 flex flex-col"
                >
                  <div className="flex justify-center mb-3">
                    {p.foto ? (
                      <img src={p.foto} alt={p.nombre} className="w-24 h-24 object-cover rounded-lg border-2 border-yellow-400" />
                    ) : (
                      <div className="w-24 h-24 bg-gray-300 rounded-lg flex items-center justify-center text-gray-600">
                        Sin foto
                      </div>
                    )}
                  </div>

                  <h2 className="text-lg font-semibold text-gray-800 text-center">{p.nombre}</h2>
                  <p className="text-center text-gray-600">${p.precio}</p>
                  <p className="text-center text-gray-600 text-sm">Stock: {p.stock}</p>

                  <input
                    type="number"
                    min="0"
                    max={p.stock}
                    value={seleccion[p._id] || ""}
                    onChange={(e) => handleCantidadChange(p._id, e.target.value)}
                    className="mt-4 p-2 border rounded-lg text-gray-800 focus:ring-2 focus:ring-yellow-400 outline-none"
                    placeholder="Cantidad"
                  />
                </motion.div>
              ))}
            </div>
          </div>

        </div>
      </motion.div>
    </main>
  );
}
