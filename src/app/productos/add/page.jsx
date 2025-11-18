"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Header from "@/components/Header";

export default function RegistrarProductoPage() {
  const [formData, setFormData] = useState({
    nombre: "",
    precio: "",
    descripcion: "",
    stock: "",
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [message, setMessage] = useState("");

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [photo, setPhoto] = useState(null);
  const [isCameraOn, setIsCameraOn] = useState(false);

  const isFormValid =
    formData.nombre.trim() !== "" &&
    formData.precio !== "" &&
    parseFloat(formData.precio) >= 0 &&
    formData.descripcion.trim() !== "" &&
    formData.stock !== "" &&
    parseInt(formData.stock) >= 0 &&
    (file !== null || photo !== null);

  // Cámara
  useEffect(() => {
    if (!isCameraOn) return;
    const iniciarCamara = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (err) {
        console.error("Error al acceder a la cámara:", err);
      }
    };
    iniciarCamara();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
      }
    };
  }, [isCameraOn]);

  const handleChange = (e) => {
    let { name, value } = e.target;
    if ((name === "precio" || name === "stock") && value < 0) value = 0;
    setFormData({ ...formData, [name]: value });
  };

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      const f = e.target.files[0];
      setFile(f);
      setPreview(URL.createObjectURL(f));
    } else {
      setFile(null);
      setPreview(null);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setPreview(null);
  };

  const tomarFoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    const videoWidth = video.videoWidth;
    const videoHeight = video.videoHeight;
    const size = Math.min(videoWidth, videoHeight);
    const offsetX = (videoWidth - size) / 2;
    const offsetY = (videoHeight - size) / 2;

    canvas.width = size;
    canvas.height = size;

    context.save();
    context.scale(-1, 1);
    context.drawImage(video, offsetX, offsetY, size, size, -size, 0, size, size);
    context.restore();

    const imageData = canvas.toDataURL("image/png", 0.9);
    setPhoto(imageData);
    setPreview(imageData);
    setIsCameraOn(false);

    // Apagar cámara
    const stream = video.srcObject;
    if (stream) stream.getTracks().forEach((track) => track.stop());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!isFormValid) return;

    const data = new FormData();
    data.append("nombre", formData.nombre);
    data.append("precio", formData.precio);
    data.append("descripcion", formData.descripcion);
    data.append("stock", formData.stock);

    if (file) data.append("foto", file);
    else if (photo) {
      const blob = await (await fetch(photo)).blob();
      data.append("foto", blob, "captura.png");
    }

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        body: data,
      });

      const result = await res.json();
      if (res.ok) {
        setMessage("✅ Producto registrado correctamente");
        setFormData({ nombre: "", precio: "", descripcion: "", stock: "" });
        setFile(null);
        setPreview(null);
        setPhoto(null);
      } else {
        setMessage(result.error || "❌ Error al registrar");
      }
    } catch (error) {
      console.error("Error en la petición:", error);
      setMessage("❌ Error al conectar con el servidor");
    }
  };

return (
  <main className="min-h-screen bg-gray-100 pt-28 px-4 pb-12 flex flex-col items-center">
    <Header showBack={true} />

    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-white w-full max-w-4xl rounded-3xl shadow-xl overflow-hidden border border-gray-200"
    >
      {/* HEADER DE LA TARJETA */}
      <div className="bg-yellow-500 text-white py-6 px-8">
        <h1 className="text-3xl font-extrabold tracking-wide">
          Registrar Producto
        </h1>
        <p className="opacity-90 text-sm mt-1">
          Complete los campos para agregar un artículo al inventario.
        </p>
      </div>

      {/* CONTENIDO DIVIDIDO */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-0">

        {/* COLUMNA IZQUIERDA – IMAGEN */}
        <div className="bg-yellow-50 p-6 flex flex-col justify-center items-center border-r md:border-r-gray-200">

          {preview ? (
            <div className="flex flex-col items-center space-y-3">
              <img
                src={preview}
                alt="preview"
                className="w-56 h-56 object-cover rounded-xl border-4 border-yellow-400 shadow-lg"
              />
              <button
                type="button"
                onClick={handleRemoveFile}
                className="text-red-600 font-semibold hover:underline"
              >
                Quitar imagen
              </button>
            </div>
          ) : isCameraOn ? (
            <div className="flex flex-col items-center space-y-3">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-56 h-56 bg-black rounded-xl border-4 border-yellow-400"
                style={{ transform: "scaleX(-1)" }}
              />
              <button
                type="button"
                onClick={tomarFoto}
                className="bg-yellow-600 text-white px-4 py-2 rounded-xl hover:bg-yellow-700 shadow-md"
              >
                Tomar Foto
              </button>
              <canvas ref={canvasRef} className="hidden" />
            </div>
          ) : (
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="w-56 h-56 rounded-xl border-4 border-dashed border-yellow-400 flex items-center justify-center">
                <p className="text-gray-600">Sin imagen</p>
              </div>

              <label
                htmlFor="fileInput"
                className="cursor-pointer font-semibold text-yellow-700 hover:underline"
              >
                Seleccionar archivo
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="fileInput"
              />

              <p
                className="cursor-pointer text-yellow-600 hover:underline"
                onClick={() => setIsCameraOn(true)}
              >
                Usar cámara
              </p>
            </div>
          )}
        </div>

        {/* COLUMNA DERECHA – FORMULARIO */}
        <form
          onSubmit={handleSubmit}
          className="p-8 space-y-5 bg-white"
        >
          {message && (
            <p className="text-center bg-yellow-100 border border-yellow-400 text-yellow-700 p-2 rounded-lg font-semibold">
              {message}
            </p>
          )}

          <div className="space-y-1">
            <label className="font-semibold text-gray-700">Nombre</label>
            <input
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-yellow-400 outline-none"
              placeholder="Ej: Arroz 5kg"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="font-semibold text-gray-700">Precio</label>
              <input
                type="number"
                name="precio"
                value={formData.precio}
                onChange={handleChange}
                className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-yellow-400 outline-none"
                min="0"
              />
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-gray-700">Stock</label>
              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleChange}
                className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-yellow-400 outline-none"
                min="0"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-semibold text-gray-700">Descripción</label>
            <textarea
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-yellow-400 outline-none"
              rows={3}
            />
          </div>

          <motion.button
            type="submit"
            disabled={!isFormValid}
            whileHover={isFormValid ? { scale: 1.03 } : {}}
            whileTap={isFormValid ? { scale: 0.97 } : {}}
            className={`w-full py-3 rounded-xl text-white font-bold shadow-md
              ${
                isFormValid
                  ? "bg-yellow-600 hover:bg-yellow-700 cursor-pointer"
                  : "bg-yellow-300 cursor-not-allowed"
              }`}
          >
            Registrar Producto
          </motion.button>
        </form>
      </div>
    </motion.div>
  </main>
);

}
