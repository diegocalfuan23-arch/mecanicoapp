import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { cliente } from "@/db/schema";

/**
 * Correlativo de cliente por taller (Cliente #1, #2...). Vive fuera de
 * los archivos "use server": ahí cualquiera podía llamarlo con el id de
 * otro taller.
 */
export async function siguienteNumeroCliente(tallerId: string) {
  const [{ ultimo }] = await db
    .select({ ultimo: sql<number>`coalesce(max(${cliente.numero}), 0)`.mapWith(Number) })
    .from(cliente)
    .where(eq(cliente.tallerId, tallerId));
  return ultimo + 1;
}
