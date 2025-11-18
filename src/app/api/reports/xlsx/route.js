import mongoose from "mongoose";
import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { connectDB } from "@/lib/db";
import Sale from "@/lib/models/sale";
import Product from "@/lib/models/product";
import Client from "@/lib/models/client";
import crypto from "crypto";

/**
 * Route: GET /api/report
 * Ejemplos:
 *  - /api/report?tipo=ventas
 *  - /api/report?tipo=ventas-por-rango&desde=2024-01-01&hasta=2024-01-31
 *  - /api/report?tipo=ventas-diarias&desde=2024-01-01&hasta=2024-01-31
 *  - /api/report?tipo=productos
 *  - /api/report?tipo=productos-sin-stock&limite=50
 *  - /api/report?tipo=top-productos&topN=10
 *  - /api/report?tipo=clientes-top&topN=10
 *  - /api/report?tipo=cliente-detallado&clienteNombre=Juan
 *
 * Responde con un XLSX descargable.
 */

// ----------------------- Estilos globales -----------------------
const headerStyle = {
  font: { bold: true, color: { argb: "FFFFFFFF" }, size: 12 },
  fill: { type: "pattern", pattern: "solid", fgColor: { argb: "FF005A9E" } },
  alignment: { horizontal: "center", vertical: "middle", wrapText: true },
  border: {
    top: { style: "thin" },
    left: { style: "thin" },
    bottom: { style: "thin" },
    right: { style: "thin" },
  },
};

const cellStyle = {
  alignment: { horizontal: "left", vertical: "middle", wrapText: true },
  border: {
    top: { style: "thin" },
    left: { style: "thin" },
    bottom: { style: "thin" },
    right: { style: "thin" },
  },
};

// ----------------------- Helpers -----------------------
const formatDateTime = (d) => {
  if (!d) return "";
  const dt = new Date(d);
  const pad = (n) => String(n).padStart(2, "0");
  return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())} ${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
};

const applyHeaderStyle = (row) => {
  row.eachCell((cell) => Object.assign(cell, headerStyle));
};

const applyRowStyle = (row) => {
  row.eachCell((cell) => {
    // preserve headerStyle if present
    if (!cell.font || !cell.font.bold) Object.assign(cell, cellStyle);
  });
};

const toCurrency = (v) => {
  if (v == null) return 0;
  return Number(v);
};

const safePopulateSales = async (query = {}) => {
  // populate client and items.productId but tolerate missing product
  return Sale.find(query)
    .populate("client", "nombre")
    .populate("items.productId", "id nombre precio")
    .lean();
};

// ordena productos por nombre por defecto
const safeGetProducts = async (filter = {}) => {
  return Product.find(filter).sort({ nombre: 1 }).lean();
};

// ----------------------- Agregaciones utilitarias -----------------------

// Obtiene top productos (cantidad y total)
const getTopProductos = async (topN = 10, filtro = {}) => {
  // agregamos filtro de ventas si viene
  const pipeline = [
    { $match: filtro },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.productId",
        nombre: { $first: "$items.nombre" },
        cantidadVendida: { $sum: "$items.cantidad" },
        totalVend: { $sum: "$items.subtotal" },
      },
    },
    { $sort: { cantidadVendida: -1 } },
    { $limit: topN },
  ];

  const res = await Sale.aggregate(pipeline);
  // convertir ObjectId a string
  return res.map((r) => ({ ...r, _id: r._id ? r._id.toString() : null }));
};

// Obtiene top clientes por gasto total
const getTopClientes = async (topN = 10, filtro = {}) => {
  const pipeline = [
    { $match: filtro },
    {
      $group: {
        _id: "$client",
        totalGastado: { $sum: "$total" },
        ventas: { $sum: 1 },
      },
    },
    { $sort: { totalGastado: -1 } },
    { $limit: topN },
  ];

  const res = await Sale.aggregate(pipeline);
  // popular nombres de cliente manualmente
  const populated = [];
  for (const r of res) {
    let nombre = "N/A";
    try {
      if (r._id) {
        const c = await Client.findById(r._id).lean();
        if (c) nombre = c.nombre;
      }
    } catch (e) {
      // ignore
    }
    populated.push({ id: r._id ? r._id.toString() : null, nombre, totalGastado: r.totalGastado, ventas: r.ventas });
  }
  return populated;
};

// Ventas por día entre rango (array de {date, total, ventasCount})
const getVentasPorDia = async (desde, hasta) => {
  const match = {};
  if (desde || hasta) {
    match.date = {};
    if (desde) match.date.$gte = new Date(desde);
    if (hasta) {
      const d = new Date(hasta);
      d.setHours(23, 59, 59, 999);
      match.date.$lte = d;
    }
  }

  const pipeline = [
    { $match: match },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$date" },
        },
        totalDia: { $sum: "$total" },
        ventasCount: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ];

  const res = await Sale.aggregate(pipeline);
  return res.map((r) => ({ date: r._id, totalDia: r.totalDia, ventasCount: r.ventasCount }));
};

// ----------------------- Generador de nombre de archivo -----------------------
const filenameSafe = (tipo) => {
  const now = new Date();
  const stamp = now.toISOString().replace(/[:.]/g, "-");
  const rand = crypto.randomBytes(3).toString("hex");
  return `reporte_${tipo}_${stamp}_${rand}.xlsx`;
};

// ----------------------- Main handler -----------------------
export async function GET(req) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const tipo = (searchParams.get("tipo") || "ventas").trim();
    const desde = searchParams.get("desde") || null; // YYYY-MM-DD
    const hasta = searchParams.get("hasta") || null; // YYYY-MM-DD
    const clienteNombre = (searchParams.get("clienteNombre") || "").trim();
    const topN = parseInt(searchParams.get("topN") || "10", 10);
    const limite = parseInt(searchParams.get("limite") || "50", 10);

    const workbook = new ExcelJS.Workbook();
    workbook.creator = "Sistema de Reportes";
    workbook.created = new Date();

    let worksheet = workbook.addWorksheet("Reporte");

    // Helpers para legibilidad
    const addTitle = (ws, title) => {
      ws.mergeCells("A1", "H1");
      const cell = ws.getCell("A1");
      cell.value = title;
      cell.font = { bold: true, size: 16 };
      cell.alignment = { horizontal: "center" };
      ws.addRow([]);
    };

    // ---------------------- Tipo: ventas (detallado) ----------------------
    if (tipo === "ventas") {
      addTitle(worksheet, "Reporte de Ventas - Detallado");

      worksheet.addRow(["Fecha", "Cliente", "Producto", "Código", "Precio Unitario", "Cantidad", "Subtotal", "Total Venta"]);
      applyHeaderStyle(worksheet.getRow(3));

      const ventas = await safePopulateSales();

      let totalGlobal = 0;
      if (ventas.length === 0) {
        worksheet.addRow(["No hay ventas registradas"]);
      } else {
        for (const v of ventas) {
          const clienteNombreRow = v.client?.nombre || "N/A";
          for (const item of v.items) {
            const p = item.productId || null;
            const codigo = p?.id || (p?._id ? p._id.toString() : (item.productId ? String(item.productId) : "N/A"));
            const precioUnit = p?.precio ?? item.precio ?? 0;
            const row = worksheet.addRow([
              formatDateTime(v.date),
              clienteNombreRow,
              p?.nombre || item.nombre || "N/A",
              codigo,
              toCurrency(precioUnit),
              item.cantidad ?? 0,
              toCurrency(item.subtotal ?? (item.cantidad * precioUnit)),
              toCurrency(v.total),
            ]);
            applyRowStyle(row);

            // formatear celdas numéricas
            row.getCell(5).numFmt = '"$"#,##0.00';
            row.getCell(7).numFmt = '"$"#,##0.00';
            row.getCell(8).numFmt = '"$"#,##0.00';
          }
          totalGlobal += toCurrency(v.total);
        }

        worksheet.addRow([]);
        const totalRow = worksheet.addRow(["", "", "", "", "", "", "TOTAL GENERAL", totalGlobal]);
        totalRow.font = { bold: true, size: 12 };
        totalRow.getCell(8).numFmt = '"$"#,##0.00';
      }

      worksheet.columns = [
        { width: 20 }, // Fecha
        { width: 28 }, // Cliente
        { width: 30 }, // Producto
        { width: 18 }, // Código
        { width: 16 }, // Precio unitario
        { width: 12 }, // Cantidad
        { width: 16 }, // Subtotal
        { width: 16 }, // Total venta
      ];
    }

    // ---------------------- Tipo: ventas-por-rango ----------------------
    else if (tipo === "ventas-por-rango") {
      addTitle(worksheet, `Ventas por rango ${desde || "inicio"} a ${hasta || "hoy"}`);
      worksheet.addRow(["Fecha", "Cliente", "Total Venta"]);
      applyHeaderStyle(worksheet.getRow(3));

      const match = {};
      if (desde) match.date = { $gte: new Date(desde) };
      if (hasta) {
        if (!match.date) match.date = {};
        const d = new Date(hasta);
        d.setHours(23, 59, 59, 999);
        match.date.$lte = d;
      }

      const ventas = await Sale.find(match).populate("client", "nombre").lean();
      if (ventas.length === 0) {
        worksheet.addRow(["No hay ventas en ese rango"]);
      } else {
        for (const v of ventas) {
          const row = worksheet.addRow([formatDateTime(v.date), v.client?.nombre || "N/A", toCurrency(v.total)]);
          applyRowStyle(row);
          row.getCell(3).numFmt = '"$"#,##0.00';
        }
      }

      worksheet.columns = [{ width: 20 }, { width: 30 }, { width: 18 }];
    }

    // ---------------------- Tipo: ventas-diarias ----------------------
    else if (tipo === "ventas-diarias") {
      addTitle(worksheet, `Ventas por día ${desde || "inicio"} a ${hasta || "hoy"}`);
      worksheet.addRow(["Fecha", "Total Día", "Cantidad Ventas"]);
      applyHeaderStyle(worksheet.getRow(3));

      const byDay = await getVentasPorDia(desde, hasta);
      if (!byDay || byDay.length === 0) {
        worksheet.addRow(["No hay datos"]);
      } else {
        for (const r of byDay) {
          const row = worksheet.addRow([r.date, toCurrency(r.totalDia), r.ventasCount]);
          applyRowStyle(row);
          row.getCell(2).numFmt = '"$"#,##0.00';
        }

        // Resumen: día con más ventas y día con menos ventas
        const maxDia = byDay.reduce((a, b) => (b.totalDia > a.totalDia ? b : a), byDay[0]);
        const minDia = byDay.reduce((a, b) => (b.totalDia < a.totalDia ? b : a), byDay[0]);
        worksheet.addRow([]);
        const resumenTitle = worksheet.addRow(["Día con más ventas", maxDia.date, maxDia.totalDia]);
        resumenTitle.getCell(3).numFmt = '"$"#,##0.00';
        const resumenLow = worksheet.addRow(["Día con menos ventas", minDia.date, minDia.totalDia]);
        resumenLow.getCell(3).numFmt = '"$"#,##0.00';
      }

      worksheet.columns = [{ width: 16 }, { width: 18 }, { width: 14 }];
    }

    // ---------------------- Tipo: productos ----------------------
    else if (tipo === "productos") {
      addTitle(worksheet, "Reporte de Productos (en stock)");
      worksheet.addRow(["Código", "Nombre", "Precio", "Stock", "Descripción", "Creado"]);
      applyHeaderStyle(worksheet.getRow(3));

      const productos = await safeGetProducts({ stock: { $gte: 0 } });
      if (!productos || productos.length === 0) {
        worksheet.addRow(["No hay productos"]);
      } else {
        for (const p of productos.slice(0, limite)) {
          const row = worksheet.addRow([p.id || (p._id ? p._id.toString() : ""), p.nombre, toCurrency(p.precio), p.stock, p.descripcion || "", p.createdAt ? formatDateTime(p.createdAt) : ""]);
          applyRowStyle(row);
          row.getCell(3).numFmt = '"$"#,##0.00';
        }
      }

      worksheet.columns = [{ width: 18 }, { width: 32 }, { width: 14 }, { width: 12 }, { width: 40 }, { width: 20 }];
    }

    // ---------------------- Tipo: productos-sin-stock ----------------------
    else if (tipo === "productos-sin-stock") {
      addTitle(worksheet, "Productos sin stock (stock <= 0)");
      worksheet.addRow(["Código", "Nombre", "Precio", "Stock", "Descripción"]);
      applyHeaderStyle(worksheet.getRow(3));

      const productos = await Product.find({ stock: { $lte: 0 } }).lean();
      if (!productos || productos.length === 0) {
        worksheet.addRow(["No hay productos sin stock"]);
      } else {
        for (const p of productos.slice(0, limite)) {
          const row = worksheet.addRow([p.id || (p._id ? p._id.toString() : ""), p.nombre, toCurrency(p.precio), p.stock, p.descripcion || ""]);
          applyRowStyle(row);
          row.getCell(3).numFmt = '"$"#,##0.00';
        }
      }

      worksheet.columns = [{ width: 18 }, { width: 32 }, { width: 14 }, { width: 12 }, { width: 40 }];
    }

    // ---------------------- Tipo: top-productos ----------------------
    else if (tipo === "top-productos") {
      addTitle(worksheet, `Top ${topN} Productos - por cantidad vendida`);
      worksheet.addRow(["Pos", "Producto ID", "Nombre", "Cantidad Vendida", "Total Vendido"]);
      applyHeaderStyle(worksheet.getRow(3));

      const tops = await getTopProductos(topN);
      if (!tops || tops.length === 0) {
        worksheet.addRow(["No hay datos"]);
      } else {
        tops.forEach((t, idx) => {
          const row = worksheet.addRow([idx + 1, t._id || "N/A", t.nombre || "N/A", t.cantidadVendida || 0, toCurrency(t.totalVend || 0)]);
          applyRowStyle(row);
          row.getCell(5).numFmt = '"$"#,##0.00';
        });
      }

      worksheet.columns = [{ width: 6 }, { width: 28 }, { width: 32 }, { width: 18 }, { width: 18 }];
    }

    // ---------------------- Tipo: clientes-top ----------------------
    else if (tipo === "clientes-top") {
      addTitle(worksheet, `Top ${topN} Clientes - por gasto total`);
      worksheet.addRow(["Pos", "Cliente ID", "Cliente Nombre", "Total Gastado", "Cantidad Ventas"]);
      applyHeaderStyle(worksheet.getRow(3));

      const tops = await getTopClientes(topN);
      if (!tops || tops.length === 0) {
        worksheet.addRow(["No hay datos"]);
      } else {
        tops.forEach((t, idx) => {
          const row = worksheet.addRow([idx + 1, t.id || "N/A", t.nombre || "N/A", toCurrency(t.totalGastado || 0), t.ventas || 0]);
          applyRowStyle(row);
          row.getCell(4).numFmt = '"$"#,##0.00';
        });
      }

      worksheet.columns = [{ width: 6 }, { width: 28 }, { width: 32 }, { width: 18 }, { width: 14 }];
    }

    // ---------------------- Tipo: cliente-detallado ----------------------
    else if (tipo === "cliente-detallado") {
      addTitle(worksheet, `Detalle de Cliente: ${clienteNombre || "N/A"}`);
      if (!clienteNombre) {
        worksheet.addRow(["Error: falta clienteNombre en querystring"]);
      } else {
        const cliente = await Client.findOne({ nombre: { $regex: clienteNombre, $options: "i" } }).lean();
        if (!cliente) {
          worksheet.addRow(["Cliente no encontrado"]);
        } else {
          worksheet.addRow(["Fecha", "Producto", "Codigo", "Precio Unitario", "Cantidad", "Subtotal", "Total Venta"]);
          applyHeaderStyle(worksheet.getRow(3));

          const ventas = await Sale.find({ client: cliente._id }).populate("items.productId", "id nombre precio").lean();
          if (!ventas || ventas.length === 0) {
            worksheet.addRow(["El cliente no tiene ventas"]);
          } else {
            let totalCliente = 0;
            for (const v of ventas) {
              for (const item of v.items) {
                const p = item.productId || null;
                const codigo = p?.id || (p?._id ? p._id.toString() : "N/A");
                const precioUnit = p?.precio ?? item.precio ?? 0;
                const row = worksheet.addRow([formatDateTime(v.date), p?.nombre || item.nombre || "N/A", codigo, toCurrency(precioUnit), item.cantidad ?? 0, toCurrency(item.subtotal ?? (precioUnit * (item.cantidad ?? 0))), toCurrency(v.total)]);
                applyRowStyle(row);
                row.getCell(4).numFmt = '"$"#,##0.00';
                row.getCell(6).numFmt = '"$"#,##0.00';
                row.getCell(7).numFmt = '"$"#,##0.00';
              }
              totalCliente += toCurrency(v.total);
            }

            worksheet.addRow([]);
            const tot = worksheet.addRow(["", "", "", "", "", "TOTAL CLIENTE", totalCliente]);
            tot.font = { bold: true };
            tot.getCell(7).numFmt = '"$"#,##0.00';
          }
        }
      }

      worksheet.columns = [{ width: 18 }, { width: 30 }, { width: 18 }, { width: 16 }, { width: 12 }, { width: 16 }, { width: 16 }];
    }

    // ---------------------- Tipo inválido ----------------------
    else {
      return NextResponse.json({ error: `Tipo de reporte inválido: ${tipo}` }, { status: 400 });
    }

    // Establecer estilos generales: freeze header row (la fila 3 contiene los headers)
    try {
      worksheet.views = [{ state: "frozen", xSplit: 0, ySplit: 3 }];
    } catch (e) {
      // ignore si no aplica
    }

    // Ajustar autosize razonable — ExcelJS no soporta auto width perfecto, dejamos widths establecidos
    // Añadir metadatos simples
    workbook.modified = new Date();

    const buffer = await workbook.xlsx.writeBuffer();
    const fileName = filenameSafe(tipo);

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${fileName}"`,
      },
    });
  } catch (err) {
    console.error("❌ ERROR REPORTES (mejorado):", err);
    return NextResponse.json({ error: "Error generando reporte" }, { status: 500 });
  }
}
