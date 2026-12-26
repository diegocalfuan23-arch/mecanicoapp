import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { cliente, itemServicio, parte, proveedor, vehiculo } from "@/db/schema";

const TABLAS = { cliente, vehiculo, parte, proveedor, itemServicio };

/**
 * Si todos esos ids son del taller. Los ids llegan del navegador: sin
 * esto, enlazar uno ajeno dejaba ver los datos de otro taller.
 */
export async function sonDelTaller(
  tabla: keyof typeof TABLAS,
  tallerId: string,
  ids: (string | null | undefined)[]
) {
  const unicos = [...new Set(ids.filter((x): x is string => !!x))];
  if (unicos.length === 0) return true;

  const t = TABLAS[tabla];
  const filas = await db
    .select({ id: t.id })
    .from(t)
    .where(and(eq(t.tallerId, tallerId), inArray(t.id, unicos)));
  return filas.length === unicos.length;
}
