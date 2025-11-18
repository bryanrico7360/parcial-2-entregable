// Página de Reportes completamente rediseñada
// Estructura distinta y esquema de color AMARILLO

"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import Header from "@/components/Header";

export default function ReportePage() {
  const [loading, setLoading] = useState({ ventas: false, productos: false, cliente: false });
  const [cliente, setCliente] = useState("");

  const generarReporte = async (tipo) => {
    setLoading((prev) => ({ ...prev, [tipo]: true }));
    try {
      let url = `/api/reports/xlsx?tipo=${tipo}`;
      if (tipo === "cliente" && cliente.trim()) {
        url += `&clienteNombre=${encodeURIComponent(cliente.trim())}`;
      }

      const res = await fetch(url);
      if (!res.ok) throw new Error("Error generando XLS");

      const blob = await res.blob();
      const a = document.createElement("a");
      a.href = window.URL.createObjectURL(blob);
      a.download = `reporte_${tipo}.xlsx`;
      a.click();
    } catch (err) {
      alert("❌ Error al generar reporte");
    } finally {
      setLoading((prev) => ({ ...prev, [tipo]: false }));
    }
  };

  return (
    <main className="min-h-screen flex flex-col bg-yellow-100">
      {/* Header con barra amarilla */}
      <div className="bg-yellow-400 shadow-md py-4 px-6 fixed top-0 left-0 right-0 z-20">
        <Header />
      </div>

      {/* Contenedor central tipo panel + sidebar */}
      <div className="flex flex-col md:flex-row gap-8 p-6 mt-24">
        {/* PANEL PRINCIPAL */}
        <motion.div
          className="flex-1 bg-white rounded-2xl shadow-xl p-8 border-l-8 border-yellow-500"
          initial={{ x: -40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl font-bold text-yellow-700 mb-6">Generar Reportes</h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Botón Ventas */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              disabled={loading.ventas}
              onClick={() => generarReporte("ventas")}
              className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 rounded-xl shadow-md cursor-pointer"
            >
              {loading.ventas ? "Generando..." : "Reporte de Ventas"}
            </motion.button>

            {/* Botón Productos */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              disabled={loading.productos}
              onClick={() => generarReporte("productos")}
              className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 rounded-xl shadow-md cursor-pointer"
            >
              {loading.productos ? "Generando..." : "Reporte de Stock"}
            </motion.button>
          </div>

          {/* Reporte por cliente */}
          <div className="mt-8 bg-yellow-50 p-5 rounded-xl border border-yellow-300 shadow-sm">
            <h2 className="text-xl font-bold text-yellow-700 mb-3">Reporte por Cliente</h2>

            <input
              type="text"
              placeholder="Nombre o ID del cliente"
              value={cliente}
              onChange={(e) => setCliente(e.target.value)}
              className="w-full border border-yellow-300 rounded-lg p-2 mb-4 bg-white"
            />

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              disabled={loading.cliente}
              onClick={() => generarReporte("cliente")}
              className="w-full bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-3 rounded-xl cursor-pointer"
            >
              {loading.cliente ? "Generando..." : "Generar Reporte"}
            </motion.button>
          </div>
        </motion.div>

        {/* SIDEBAR INFORMATIVA */}
        <motion.aside
          className="md:w-80 bg-yellow-200 p-6 rounded-2xl shadow-xl border border-yellow-300 h-fit"
          initial={{ x: 40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-xl font-bold text-yellow-800 mb-4">Información</h2>
          <p className="text-yellow-900 font-medium mb-2">• Genera reportes en formato XLSX.</p>
          <p className="text-yellow-900 font-medium mb-2">• Descarga automática al finalizar.</p>
          <p className="text-yellow-900 font-medium">• Incluye reportes de ventas, stock y clientes.</p>
        </motion.aside>
      </div>
    </main>
  );
}