"use server";

import { revalidatePath } from "next/cache";
import { eq, and, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { vehiculo, cliente, trabajo, vehiculoExterno } from "@/db/schema";
import { tallerActual, tienePlan } from "@/lib/taller";
import { siguienteNumeroCliente } from "@/lib/numero-cliente";
import { sonDelTaller } from "@/lib/pertenencia";
import { TIPOS_VEHICULO } from "@/lib/tipos-vehiculo";

function id() {
  return crypto.randomUUID();
}

/**
 * Versión liviana de listarVehiculos, sin el join con cliente — para
 * selectores (ej. Ventas POS) que solo necesitan buscar y mostrar el
 * vehículo, no la ficha completa del propietario.
 */
export async function listarVehiculosParaSelector() {
  const tallerId = await tallerActual();

  return db
    .select({
      id: vehiculo.id,
      patente: vehiculo.patente,
      marca: vehiculo.marca,
      modelo: vehiculo.modelo,
      anio: vehiculo.anio,
      color: vehiculo.color,
    })
    .from(vehiculo)
    .where(eq(vehiculo.tallerId, tallerId))
    .orderBy(vehiculo.patente);
}

export type DatosVehiculo = {
  patente: string;
  vin?: string;
  marca?: string;
  modelo?: string;
  anio?: string;
  color?: string;
  tipo?: string;
  motor?: string;
  configuracionMotor?: string;
  cilindrada?: string;
  movil?: string;
  procedencia?: string;
  kilometrajeInicial?: string;
  // Cliente ya elegido del catálogo de Propietarios (BuscadorCliente)
  // — cuando viene, no se busca/crea por nombre, se usa directo.
  propietarioId?: string;
  // Solo queda como respaldo para llamadores que aún no migraron a
  // propietarioId (ej. ninguno hoy, pero se mantiene por compatibilidad
  // si algún formulario no pasa el buscador).
  propietarioNombre?: string;
  propietarioTelefono?: string;
  copropietario?: string;
  copropietarioTelefono?: string;
  primeraVez: boolean;
  comparteHistorial: boolean;
  notas?: string;
};

/**
 * Autocompleta datos del vehículo por patente — todos los planes.
 * Orden de búsqueda, de más barato a más caro: (1) `vehiculo` — si
 * cualquier taller ya lo registró, sus datos técnicos sirven igual;
 * (2) `vehiculoExterno` — caché de una consulta a GetAPI anterior;
 * (3) recién ahí se llama a GetAPI (getapi.cl), con key de prueba
 * mientras se evalúa si conviene un plan pago. La respuesta de GetAPI
 * se guarda en vehiculoExterno (compartida entre todos los talleres)
 * para no volver a gastar cuota si la misma patente se busca de nuevo
 * — marca/modelo/VIN prácticamente nunca cambian, así que el caché no
 * vence.
 */
export async function buscarPorPatente(patente: string) {
  // Disponible desde Plan Prueba (ver FUNCIONES_POR_PLAN) — el costo
  // real está acotado por el caché compartido en vehiculoExterno. El
  // chequeo igual queda: una server action es invocable sin pasar por
  // la UI, y esto exige sesión válida antes de gastar la key.
  if (!(await tienePlan("busquedaPatente"))) {
    return { error: "Esta función no está disponible." };
  }

  const limpia = patente.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!limpia) return { error: "Escribe una patente." };

  // Marca/modelo/VIN no cambian según quién sea el dueño — si CUALQUIER
  // taller ya registró esta patente, sus datos técnicos sirven igual y
  // evitan gastar cuota de la API. Global (sin tallerId), igual que el
  // índice vehiculo_patente_global_idx ya pensado para esto.
  const [yaRegistrado] = await db
    .select({
      vin: vehiculo.vin,
      marca: vehiculo.marca,
      modelo: vehiculo.modelo,
      anio: vehiculo.anio,
      color: vehiculo.color,
      motor: vehiculo.motor,
      cilindrada: vehiculo.cilindrada,
      tipo: vehiculo.tipo,
      kilometrajeInicial: vehiculo.kilometrajeInicial,
    })
    .from(vehiculo)
    .where(eq(vehiculo.patente, limpia))
    .limit(1);

  if (yaRegistrado) {
    return {
      ok: true as const,
      datos: {
        vin: yaRegistrado.vin ?? "",
        marca: yaRegistrado.marca ?? "",
        modelo: yaRegistrado.modelo ?? "",
        anio: yaRegistrado.anio ? String(yaRegistrado.anio) : "",
        color: yaRegistrado.color ?? "",
        motor: yaRegistrado.motor ?? "",
        cilindrada: yaRegistrado.cilindrada ?? "",
        tipo: yaRegistrado.tipo ?? "",
        kilometrajeInicial:
          yaRegistrado.kilometrajeInicial != null
            ? String(yaRegistrado.kilometrajeInicial)
            : "",
      },
    };
  }

  const [enCache] = await db
    .select()
    .from(vehiculoExterno)
    .where(eq(vehiculoExterno.patente, limpia))
    .limit(1);

  if (enCache) {
    return {
      ok: true as const,
      datos: {
        vin: enCache.vin ?? "",
        marca: enCache.marca ?? "",
        modelo: enCache.modelo ?? "",
        anio: enCache.anio ? String(enCache.anio) : "",
        color: enCache.color ?? "",
        motor: enCache.motor ?? "",
        cilindrada: enCache.cilindrada ?? "",
        tipo: enCache.tipo ?? "",
        kilometrajeInicial:
          enCache.kilometraje != null ? String(enCache.kilometraje) : "",
      },
    };
  }

  const key = process.env.GETAPI_KEY;
  if (!key) return { error: "Búsqueda por patente no configurada." };

  let res: Response;
  try {
    res = await fetch(
      `https://chile.getapi.cl/v1/vehicles/plate/${limpia}`,
      { headers: { "X-Api-Key": key } }
    );
  } catch {
    return { error: "No se pudo buscar la patente. Intenta de nuevo." };
  }

  if (res.status === 404) {
    return { error: "No se encontró esa patente." };
  }
  if (res.status === 429) {
    return { error: "Muchas búsquedas seguidas. Espera un momento e intenta de nuevo." };
  }
  if (!res.ok) {
    return { error: "No se pudo buscar la patente. Intenta de nuevo." };
  }

  const cuerpo = await res.json();
  const d = cuerpo?.data;
  if (!d) return { error: "No se encontró esa patente." };

  // "Motor" en el formulario es texto libre tipo "2.4 diésel"
  // (cilindrada + combustible), no el número de serie del motor —
  // se arma igual que el mecánico lo escribiría a mano.
  const motor = [d.engine, d.fuel?.toLowerCase()].filter(Boolean).join(" ");

  // El tipo de GetAPI ("STATION WAGON") rara vez calza tal cual con
  // la lista fija del formulario ("Station wagon") — se intenta un
  // match simple; sin coincidencia clara, queda vacío en vez de
  // forzar un tipo incorrecto (el mecánico lo elige a mano).
  const tipoExterno: string | undefined = d.model?.typeVehicle?.name;
  const tipo = tipoExterno
    ? TIPOS_VEHICULO.find(
        (t) => t.toLowerCase() === tipoExterno.toLowerCase()
      )
    : undefined;

  const datos = {
    vin: d.vinNumber ?? "",
    marca: d.model?.brand?.name ?? "",
    modelo: d.model?.name ?? "",
    anio: d.year ? String(d.year) : "",
    color: d.color ?? "",
    motor,
    cilindrada: d.engine ?? "",
    tipo: tipo ?? "",
    kilometrajeInicial: d.mileage != null ? String(d.mileage) : "",
    // No traído a propósito: propietario/RUT no existen en
    // registros públicos sin verificación de identidad.
  };

  // Se guarda en caché para no volver a gastar cuota — onConflict
  // por si dos búsquedas de la misma patente entraran a la vez.
  await db
    .insert(vehiculoExterno)
    .values({
      patente: limpia,
      vin: datos.vin || null,
      marca: datos.marca || null,
      modelo: datos.modelo || null,
      anio: d.year ?? null,
      color: datos.color || null,
      motor: datos.motor || null,
      cilindrada: datos.cilindrada || null,
      tipo: datos.tipo || null,
      kilometraje: d.mileage ?? null,
    })
    .onConflictDoNothing();

  return { ok: true as const, datos };
}

export async function listarVehiculos() {
  const tallerId = await tallerActual();

  return db
    .select({
      id: vehiculo.id,
      patente: vehiculo.patente,
      vin: vehiculo.vin,
      marca: vehiculo.marca,
      modelo: vehiculo.modelo,
      anio: vehiculo.anio,
      color: vehiculo.color,
      tipo: vehiculo.tipo,
      motor: vehiculo.motor,
      configuracionMotor: vehiculo.configuracionMotor,
      cilindrada: vehiculo.cilindrada,
      movil: vehiculo.movil,
      procedencia: vehiculo.procedencia,
      kilometrajeInicial: vehiculo.kilometrajeInicial,
      copropietario: vehiculo.copropietario,
      copropietarioTelefono: vehiculo.copropietarioTelefono,
      notas: vehiculo.notas,
      primeraVez: vehiculo.primeraVez,
      comparteHistorial: vehiculo.comparteHistorial,
      propietarioId: vehiculo.propietarioId,
      propietario: cliente.nombre,
      propietarioApellido: cliente.apellido,
      propietarioRut: cliente.rut,
      propietarioTelefono: cliente.telefono,
      propietarioEmail: cliente.email,
      propietarioDireccion: cliente.direccion,
      propietarioComuna: cliente.comuna,
      propietarioCiudad: cliente.ciudad,
      esEmpresa: cliente.esEmpresa,
      empresa: cliente.empresa,
      empresaRut: cliente.empresaRut,
    })
    .from(vehiculo)
    .leftJoin(cliente, eq(vehiculo.propietarioId, cliente.id))
    .where(eq(vehiculo.tallerId, tallerId))
    .orderBy(desc(vehiculo.createdAt));
}

/**
 * Resuelve el propietario a partir de lo que mandó el formulario:
 * si viene `propietarioId` (elegido con BuscadorCliente, ya es un
 * cliente real del catálogo), se usa directo — solo se actualiza el
 * teléfono si vino uno nuevo. Sin propietarioId, cae al
 * comportamiento anterior (buscar/crear por coincidencia exacta de
 * nombre), que sigue siendo necesario para llamadores que aún no
 * pasan el buscador.
 */
async function resolverPropietarioId(
  tallerId: string,
  datos: Pick<DatosVehiculo, "propietarioId" | "propietarioNombre" | "propietarioTelefono">
) {
  if (datos.propietarioId) {
    const telefono = datos.propietarioTelefono?.trim();
    if (telefono) {
      await db
        .update(cliente)
        .set({ telefono, updatedAt: new Date() })
        .where(and(eq(cliente.id, datos.propietarioId), eq(cliente.tallerId, tallerId)));
    }
    return datos.propietarioId;
  }

  const nombre = datos.propietarioNombre?.trim();
  if (!nombre) return null;

  const existente = await db
    .select({ id: cliente.id })
    .from(cliente)
    .where(and(eq(cliente.tallerId, tallerId), eq(cliente.nombre, nombre)))
    .limit(1);

  // Solo el teléfono se toca desde acá: email/dirección/empresa son
  // datos del cliente que se editan en Propietarios, para no
  // pisarlos sin querer si este formulario no los muestra.
  const datosCliente = { telefono: datos.propietarioTelefono?.trim() || null };

  if (existente.length) {
    await db
      .update(cliente)
      .set({ ...datosCliente, updatedAt: new Date() })
      .where(eq(cliente.id, existente[0].id));
    return existente[0].id;
  }

  const nuevoId = id();
  await db.insert(cliente).values({
    id: nuevoId,
    tallerId,
    numero: await siguienteNumeroCliente(tallerId),
    nombre,
    ...datosCliente,
  });
  return nuevoId;
}

export async function actualizarVehiculo(
  vehiculoId: string,
  datos: DatosVehiculo
) {
  const tallerId = await tallerActual();
  const patente = datos.patente.trim().toUpperCase();

  const [actual] = await db
    .select({ id: vehiculo.id })
    .from(vehiculo)
    .where(and(eq(vehiculo.id, vehiculoId), eq(vehiculo.tallerId, tallerId)))
    .limit(1);

  if (!actual) return { error: "No se encontró ese vehículo." };

  // Otra ficha del taller ya puede tener esa patente.
  const repetida = await db
    .select({ id: vehiculo.id })
    .from(vehiculo)
    .where(and(eq(vehiculo.tallerId, tallerId), eq(vehiculo.patente, patente)))
    .limit(2);

  if (repetida.some((v) => v.id !== vehiculoId)) {
    return { error: `La patente ${patente} ya está en otra ficha.` };
  }

  if (!(await sonDelTaller("cliente", tallerId, [datos.propietarioId]))) {
    return { error: "Vuelve a elegir al dueño." };
  }
  const propietarioId = await resolverPropietarioId(tallerId, datos);

  await db
    .update(vehiculo)
    .set({
      patente,
      vin: datos.vin?.trim().toUpperCase() || null,
      marca: datos.marca?.trim() || null,
      modelo: datos.modelo?.trim() || null,
      anio: datos.anio ? Number(datos.anio) : null,
      color: datos.color?.trim() || null,
      tipo: datos.tipo || null,
      motor: datos.motor?.trim() || null,
      configuracionMotor: datos.configuracionMotor || null,
      cilindrada: datos.cilindrada?.trim() || null,
      movil: datos.movil?.trim() || null,
      procedencia: datos.procedencia || null,
      kilometrajeInicial: datos.kilometrajeInicial
        ? Number(datos.kilometrajeInicial)
        : null,
      propietarioId,
      copropietario: datos.copropietario?.trim() || null,
      copropietarioTelefono: datos.copropietarioTelefono?.trim() || null,
      primeraVez: datos.primeraVez,
      comparteHistorial: datos.comparteHistorial,
      consentimientoFecha: datos.comparteHistorial ? new Date() : null,
      notas: datos.notas?.trim() || null,
      updatedAt: new Date(),
    })
    .where(eq(vehiculo.id, vehiculoId));

  revalidatePath("/panel/vehiculos");
  revalidatePath("/panel/historial");
  return { ok: true };
}

/**
 * Borrar arrastra las ordenes en cascada, asi que un vehiculo con
 * historial no se elimina: ese historial es el corazon de la app.
 */
export async function eliminarVehiculo(vehiculoId: string) {
  const tallerId = await tallerActual();

  const [actual] = await db
    .select({ patente: vehiculo.patente })
    .from(vehiculo)
    .where(and(eq(vehiculo.id, vehiculoId), eq(vehiculo.tallerId, tallerId)))
    .limit(1);

  if (!actual) return { error: "No se encontró ese vehículo." };

  const [conteo] = await db
    .select({ cuantos: sql<number>`count(*)`.mapWith(Number) })
    .from(trabajo)
    .where(eq(trabajo.vehiculoId, vehiculoId));

  if (conteo.cuantos > 0) {
    return {
      error: `${actual.patente} tiene ${conteo.cuantos} ${
        conteo.cuantos === 1 ? "trabajo registrado" : "trabajos registrados"
      }. Si lo borras se pierde su historial.`,
    };
  }

  await db.delete(vehiculo).where(eq(vehiculo.id, vehiculoId));

  revalidatePath("/panel/vehiculos");
  revalidatePath("/panel/historial");
  return { ok: true };
}

export async function guardarVehiculo(datos: DatosVehiculo) {
  const tallerId = await tallerActual();
  const patente = datos.patente.trim().toUpperCase();

  const yaExiste = await db
    .select({ id: vehiculo.id })
    .from(vehiculo)
    .where(and(eq(vehiculo.tallerId, tallerId), eq(vehiculo.patente, patente)))
    .limit(1);

  if (yaExiste.length) {
    return { error: `La patente ${patente} ya está registrada.` };
  }

  if (!(await sonDelTaller("cliente", tallerId, [datos.propietarioId]))) {
    return { error: "Vuelve a elegir al dueño." };
  }
  const propietarioId = await resolverPropietarioId(tallerId, datos);

  await db.insert(vehiculo).values({
    id: id(),
    tallerId,
    patente,
    vin: datos.vin?.trim().toUpperCase() || null,
    marca: datos.marca?.trim() || null,
    modelo: datos.modelo?.trim() || null,
    anio: datos.anio ? Number(datos.anio) : null,
    color: datos.color?.trim() || null,
    tipo: datos.tipo || null,
    motor: datos.motor?.trim() || null,
    configuracionMotor: datos.configuracionMotor || null,
    cilindrada: datos.cilindrada?.trim() || null,
    movil: datos.movil?.trim() || null,
    procedencia: datos.procedencia || null,
    kilometrajeInicial: datos.kilometrajeInicial
      ? Number(datos.kilometrajeInicial)
      : null,
    propietarioId,
    copropietario: datos.copropietario?.trim() || null,
    copropietarioTelefono: datos.copropietarioTelefono?.trim() || null,
    primeraVez: datos.primeraVez,
    comparteHistorial: datos.comparteHistorial,
    consentimientoFecha: datos.comparteHistorial ? new Date() : null,
    notas: datos.notas?.trim() || null,
  });

  revalidatePath("/panel/vehiculos");
  return { ok: true };
}
