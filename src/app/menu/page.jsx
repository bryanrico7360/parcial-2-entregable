"use client";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Header from "@/components/Header";

import { Package, FileText, ShoppingCart, RefreshCcw } from "lucide-react";

export default function MenuPage() {
  const router = useRouter();

  const options = [
    {
      label: "Registrar Producto",
      route: "/productos/add",
      icon: <Package className="w-8 h-8" />,
      description: "Añadir nuevos artículos al inventario.",
    },
    {
      label: "Venta de Productos",
      route: "/productos/ventas",
      icon: <ShoppingCart className="w-8 h-8" />,
      description: "Generar facturas y procesar transacciones.",
    },
    {
      label: "Actualizar Inventario",
      route: "/productos/actualizar",
      icon: <RefreshCcw className="w-8 h-8" />,
      description: "Modificar existencias o detalles de productos existentes.",
    },
    {
      label: "Reporte Inventario",
      route: "/productos/reporte",
      icon: <FileText className="w-8 h-8" />,
      description: "Generar un documento PDF con el estado actual del stock.",
    },
  ];

  return (
    <main className="min-h-screen pt-24 pb-8 bg-gray-50 p-4 flex flex-col items-center">
      <Header showBack={false} />

      <div className="max-w-4xl mx-auto w-full">
        <h1 className="text-4xl font-extrabold text-gray-800 mb-8 text-center border-b pb-4 border-yellow-200">
          Panel de Control 
        </h1>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, staggerChildren: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {options.map((opt, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              whileHover={{
                scale: 1.03,
                boxShadow: "0 15px 25px -5px rgba(245, 158, 11, 0.4)",
                y: -5,
              }}
              whileTap={{ scale: 0.98 }}
              onClick={() => router.push(opt.route)}
              className={`cursor-pointer bg-white rounded-xl p-6 space-y-3 transition duration-300 shadow-xl overflow-hidden
                          border-b-4 border-yellow-500 hover:border-yellow-600 transform`}
            >
              <div className="flex items-center space-x-4">
                <div className="text-yellow-500 p-3 bg-yellow-50 rounded-lg">
                  {opt.icon}
                </div>

                <h2 className="text-xl font-bold text-gray-800">{opt.label}</h2>
              </div>

              <p className="text-gray-500 text-sm ml-14">{opt.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </main>
  );
}