"use client";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, LogOut } from "lucide-react";

export default function Header({ showBack = true }) {
  const router = useRouter();

  return (
    <motion.header
      className="fixed top-0 left-0 right-0 bg-white shadow-md p-4 flex justify-between items-center z-50"
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* BOTÓN DE VOLVER */}
      {showBack && (
        <motion.button
          onClick={() => router.back()}
          whileTap={{ scale: 0.9 }}
          className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition"
        >
          <ArrowLeft className="w-6 h-6 text-gray-700" />
        </motion.button>
      )}

      <h1 className="text-xl font-bold text-gray-800">Sistema Inventario</h1>

      {/* BOTÓN SALIR */}
      <motion.button
        onClick={() => router.push("/")}
        whileTap={{ scale: 0.9 }}
        className="p-2 rounded-lg bg-red-100 hover:bg-red-200 transition"
      >
        <LogOut className="w-6 h-6 text-red-600" />
      </motion.button>
    </motion.header>
  );
}
