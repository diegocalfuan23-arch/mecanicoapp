"use server";

import { revalidatePath } from "next/cache";
import { eq, and, asc, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { compra, itemCompra, proveedor, parte, itemServicio, movimientoCaja } from "@/db/schema";
import { tallerActual, tienePlan } from "@/lib/taller";
import { sonDelTaller } from "@/lib/pertenencia";

function id() {
  return crypto.randomUUID();
}

export type EstadoCompra = "pendiente" | "pagada" | "anulada";
export type OrigenItemCompra = "inventario" | "nuevo" | "manual";
/** Solo aplica a origen="nuevo" — qué catálogo crea. */
export type TipoItemNuevo = "producto" | "servicio" | "mano_obra";

export type ItemCompraEntrada = {
  origen: OrigenItemCompra;
  parteId?: string;
  tipoNuevo?: TipoItemNuevo;
  sku?: string;
  codigo?: string;
  descripcion: string;
  cantidad: number;
  costoUnitario: number;
  precioVenta?: number;
};

// ---------- Proveedores ----------

export type ProveedorOpcion = {
  id: string;
  nombre: string;
  email: string | null;
  telefono: string | null;
  documento: string | null;
  giro: string | null;
  direccion: string | null;
  notas: string | null;
};

export async function listarProveedores() {
  if (!(await tienePlan("impresionOrden"))) return [];

  const tallerId = await tallerActual();

  return db
    .select({
      id: proveedor.id,
      nombre: proveedor.nombre,
      email: proveedor.email,
      telefono: proveedor.telefono,
      documento: proveedor.documento,
      giro: proveedor.giro,
      direccion: proveedor.direccion,
      notas: proveedor.notas,
    })
    .from(proveedor)
    .where(eq(proveedor.tallerId, tallerId))
    .orderBy(asc(proveedor.nombre));
}

export async function crearProveedor(datos: {
  nombre: string;
  email?: string;
  telefono?: string;
  documento?: string;
  giro?: string;
  direccion?: string;
  notas?: string;
}) {
  if (!(await tienePlan("impresionOrden"))) {
    return { error: "Esta función es del Plan Serviteca." };
  }

  const tallerId = await tallerActual();
  const nombre = datos.nombre.trim();
  if (!nombre) return { error: "Escribe el nombre del proveedor." };

  const nuevoId = id();
  await db.insert(proveedor).values({
    id: nuevoId,
    tallerId,
    nombre,
    email: datos.email?.trim() || null,
    telefono: datos.telefono?.trim() || null,
    documento: datos.documento?.trim() || null,
    giro: datos.giro?.trim() || null,
    direccion: datos.direccion?.trim() || null,
    notas: datos.notas?.trim() || null,
  });

  revalidatePath("/panel/compras");
  return { ok: true, id: nuevoId, nombre };
}

// ---------- Repuestos existentes (para la línea "Desde inventario") ----------

export type RepuestoOpcion = {
  id: string;
  nombre: string;
  codigo: string | null;
  marca: string | null;
  stock: number;
  costo: number;
  precio: number;
};

export async function listarRepuestosParaCompra() {
  if (!(await tienePlan("impresionOrden"))) return [];

  const tallerId = await tallerActual();

  return db
    .select({
      id: parte.id,
      nombre: parte.nombre,
      codigo: parte.codigo,
      marca: parte.marca,
      stock: parte.stock,
      costo: parte.costo,
      precio: parte.precio,
    })
    .from(parte)
    .where(eq(parte.tallerId, tallerId))
    .orderBy(asc(parte.nombre));
}

// ---------- Compras ----------

export type CompraLista = {
  id: string;
  numero: number;
  proveedorNombreReal: string | null;
  proveedorNombre: string | null;
  folio: string | null;
  fecha: Date;
  estado: EstadoCompra;
  total: number;
};

export async function listarCompras() {
  if (!(await tienePlan("impresionOrden"))) return [];

  const tallerId = await tallerActual();

  const filas = await db
    .select({
      id: compra.id,
      numero: compra.numero,
      proveedorNombreReal: proveedor.nombre,
      proveedorNombre: compra.proveedorNombre,
      folio: compra.folio,
      fecha: compra.fecha,
      estado: compra.estado,
      total: compra.total,
    })
    .from(compra)
    .leftJoin(proveedor, eq(compra.proveedorId, proveedor.id))
    .where(eq(compra.tallerId, tallerId))
    .orderBy(desc(compra.fecha));

  return filas as CompraLista[];
}

const TASA_IVA = 0.19;

async function calcularTotales(items: ItemCompraEntrada[]) {
  const subtotal = items.reduce(
    (acc, i) => acc + Math.round(i.costoUnitario) * Math.max(1, Math.round(i.cantidad)),
    0
  );
  const impuesto = Math.round(subtotal * TASA_IVA);
  return { subtotal, impuesto, total: subtotal + impuesto };
}

export async function crearCompra(datos: {
  proveedorId?: string;
  proveedorNombre?: string;
  fechaIso: string;
  estado: EstadoCompra;
  folio?: string;
  notas?: string;
  items: ItemCompraEntrada[];
}) {
  if (!(await tienePlan("impresionOrden"))) {
    return { error: "Esta función es del Plan Serviteca." };
  }

  const tallerId = await tallerActual();

  if (!datos.fechaIso) return { error: "Elige la fecha de compra." };

  const items = datos.items.filter((i) => i.descripcion.trim());
  if (items.length === 0) {
    return { error: "Agrega al menos un ítem." };
  }

  const fecha = new Date(`${datos.fechaIso}T12:00:00`);
  if (Number.isNaN(fecha.getTime())) return { error: "Fecha inválida." };

  if (
    !(await sonDelTaller("proveedor", tallerId, [datos.proveedorId])) ||
    !(await sonDelTaller("parte", tallerId, items.map((i) => i.parteId)))
  ) {
    return { error: "Vuelve a elegir el proveedor y los repuestos." };
  }

  const { subtotal, impuesto, total } = await calcularTotales(items);
  // Una compra que nace anulada queda como registro, pero nada llegó.
  const suma = datos.estado !== "anulada";

  const [{ ultimo }] = await db
    .select({
      ultimo: sql<number>`coalesce(max(${compra.numero}), 0)`.mapWith(Number),
    })
    .from(compra)
    .where(eq(compra.tallerId, tallerId));

  const compraId = id();

  await db.insert(compra).values({
    id: compraId,
    tallerId,
    numero: ultimo + 1,
    proveedorId: datos.proveedorId || null,
    proveedorNombre: datos.proveedorId ? null : datos.proveedorNombre?.trim() || null,
    fecha,
    estado: datos.estado,
    folio: datos.folio?.trim() || null,
    notas: datos.notas?.trim() || null,
    subtotal,
    impuesto,
    total,
  });

  // "Producto nuevo" crea el repuesto o el servicio/mano de obra
  // antes de poder referenciarlo en la línea de la compra —
  // itemServicio no tiene stock, así que solo Producto/servicio pasa
  // por parte.
  const parteIdPorLinea = new Map<number, string>();
  const servicioIdPorLinea = new Map<number, string>();
  for (let idx = 0; idx < items.length; idx++) {
    const linea = items[idx];
    if (linea.origen === "nuevo") {
      const cantidad = Math.max(1, Math.round(linea.cantidad));
      if (linea.tipoNuevo === "servicio" || linea.tipoNuevo === "mano_obra") {
        const nuevoServicioId = id();
        await db.insert(itemServicio).values({
          id: nuevoServicioId,
          tallerId,
          tipo: linea.tipoNuevo,
          nombre: linea.descripcion.trim(),
          costo: Math.round(linea.costoUnitario),
          precio: linea.tipoNuevo === "servicio" ? (linea.precioVenta ?? null) : null,
          tarifaHora: linea.tipoNuevo === "mano_obra" ? (linea.precioVenta ?? null) : null,
        });
        servicioIdPorLinea.set(idx, nuevoServicioId);
      } else {
        const nuevaParteId = id();
        await db.insert(parte).values({
          id: nuevaParteId,
          tallerId,
          nombre: linea.descripcion.trim(),
          sku: linea.sku?.trim() || null,
          codigo: linea.codigo?.trim() || null,
          stock: suma ? cantidad : 0,
          costo: Math.round(linea.costoUnitario),
          precio: linea.precioVenta ? Math.round(linea.precioVenta) : 0,
        });
        parteIdPorLinea.set(idx, nuevaParteId);
      }
    } else if (suma && linea.origen === "inventario" && linea.parteId) {
      await db
        .update(parte)
        .set({
          stock: sql`${parte.stock} + ${Math.max(1, Math.round(linea.cantidad))}`,
          updatedAt: new Date(),
        })
        .where(and(eq(parte.id, linea.parteId), eq(parte.tallerId, tallerId)));
    }
  }

  await db.insert(itemCompra).values(
    items.map((linea, idx) => ({
      id: id(),
      compraId,
      origen: linea.origen,
      parteId:
        linea.origen === "nuevo"
          ? (parteIdPorLinea.get(idx) ?? null)
          : linea.origen === "inventario"
            ? linea.parteId || null
            : null,
      itemServicioId: linea.origen === "nuevo" ? (servicioIdPorLinea.get(idx) ?? null) : null,
      descripcion: linea.descripcion.trim(),
      cantidad: Math.max(1, Math.round(linea.cantidad)),
      costoUnitario: Math.round(linea.costoUnitario),
    }))
  );

  // "Compra pagada" ya queda disponible como origen de movimiento en
  // el filtro de Caja — se genera el egreso solo si nace pagada.
  if (datos.estado === "pagada") {
    await db.insert(movimientoCaja).values({
      id: id(),
      tallerId,
      tipo: "egreso",
      monto: total,
      descripcion: `Compra C-${ultimo + 1}${datos.proveedorNombre ? ` · ${datos.proveedorNombre}` : ""}`,
      referencia: datos.folio || null,
      categoria: "compra",
      fecha,
    });
  }

  revalidatePath("/panel/compras");
  revalidatePath("/panel/inventario");
  revalidatePath("/panel/servicios");
  revalidatePath("/panel/caja");
  return { ok: true, id: compraId, numero: ultimo + 1 };
}

export async function cambiarEstadoCompra(compraId: string, estado: EstadoCompra) {
  if (!(await tienePlan("impresionOrden"))) {
    return { error: "Esta función es del Plan Serviteca." };
  }

  const tallerId = await tallerActual();

  const [actual] = await db
    .select({
      estado: compra.estado,
      total: compra.total,
      numero: compra.numero,
      folio: compra.folio,
      proveedorNombre: compra.proveedorNombre,
      fecha: compra.fecha,
    })
    .from(compra)
    .where(and(eq(compra.id, compraId), eq(compra.tallerId, tallerId)))
    .limit(1);

  if (!actual) return { error: "Compra no encontrada." };
  if (actual.estado === estado) return { ok: true };

  await db
    .update(compra)
    .set({ estado, updatedAt: new Date() })
    .where(eq(compra.id, compraId));

  // Pasa a pagada desde otro estado → genera el egreso en Caja. El
  // stock ya subió al registrar la compra, no se toca de nuevo acá.
  if (estado === "pagada" && actual.estado !== "pagada") {
    await db.insert(movimientoCaja).values({
      id: id(),
      tallerId,
      tipo: "egreso",
      monto: actual.total,
      descripcion: `Compra C-${actual.numero}${actual.proveedorNombre ? ` · ${actual.proveedorNombre}` : ""}`,
      referencia: actual.folio || null,
      categoria: "compra",
      fecha: new Date(),
    });
  }

  // Dejó de estar pagada: el egreso se compensa con un ingreso de hoy, en
  // vez de borrarlo, para no alterar una caja que quizás ya se cerró.
  if (actual.estado === "pagada") {
    await db.insert(movimientoCaja).values({
      id: id(),
      tallerId,
      tipo: "ingreso",
      monto: actual.total,
      descripcion: `Reverso compra C-${actual.numero}`,
      referencia: actual.folio || null,
      categoria: "compra",
      fecha: new Date(),
    });
  }

  // Anular una compra revierte el stock que había sumado al
  // registrarla — sin esto, anular dejaría stock fantasma que nunca
  // llegó (o que se está devolviendo al proveedor).
  // Reactivarla lo vuelve a sumar.
  if (estado === "anulada" || actual.estado === "anulada") {
    const items = await db
      .select({
        origen: itemCompra.origen,
        parteId: itemCompra.parteId,
        cantidad: itemCompra.cantidad,
      })
      .from(itemCompra)
      .where(eq(itemCompra.compraId, compraId));

    for (const linea of items) {
      if ((linea.origen === "inventario" || linea.origen === "nuevo") && linea.parteId) {
        await db
          .update(parte)
          .set({
            stock: estado === "anulada"
                ? sql`greatest(0, ${parte.stock} - ${linea.cantidad})`
                : sql`${parte.stock} + ${linea.cantidad}`,
            updatedAt: new Date(),
          })
          .where(and(eq(parte.id, linea.parteId), eq(parte.tallerId, tallerId)));
      }
    }
  }

  revalidatePath("/panel/compras");
  revalidatePath("/panel/inventario");
  revalidatePath("/panel/caja");
  return { ok: true };
}

export async function anularCompra(compraId: string) {
  return cambiarEstadoCompra(compraId, "anulada");
}
