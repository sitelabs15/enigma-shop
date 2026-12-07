import { afterEach, describe, expect, it, vi } from "vitest";

import { CATEGORIES } from "@/data/categories";
import { CATEGORY_CVA_MAP, fetchCvaCatalog } from "@/lib/cva";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Catalog categories & CVA segmentation", () => {
  it("includes Periféricos, Sonido and Accesorios in CATEGORIES and CATEGORY_CVA_MAP", () => {
    const slugs = CATEGORIES.map((c) => c.slug);
    expect(slugs).toEqual(
      expect.arrayContaining(["monitores", "perifericos", "sonido", "accesorios"]),
    );

    expect(CATEGORY_CVA_MAP["monitores"]?.grupo).toBe("MONITORES");
    expect(CATEGORY_CVA_MAP["perifericos"]?.queries?.map((q) => q.grupo)).toEqual([
      "MOUSE",
      "TECLADOS",
      "TECLADO Y MOUSE",
      "CONECTORES",
    ]);
    expect(CATEGORY_CVA_MAP["sonido"]?.queries?.map((q) => q.grupo)).toEqual([
      "BOCINAS",
      "AUDIFONOS Y MICRO",
      "AUDIFONOS",
      "MICROFONOS",
    ]);
    expect(CATEGORY_CVA_MAP["accesorios"]?.queries?.map((q) => q.grupo)).toEqual([
      "CABLES",
      "ACCESORIOS",
      "SOPORTES Y BASES P/TV/ PROYECTORES/DVD/CONSOLAS/BOCINAS/PANTALLAS/MONOTORES",
    ]);
  });

  it("fetches and segments monitores from CVA XML", async () => {
    const mockXml = `<?xml version="1.0" encoding="UTF-8"?>
      <articulos>
        <item>
          <clave>MON-TEST-1</clave>
          <codigo_fabricante>MG2424</codigo_fabricante>
          <descripcion>MONITOR GAMER 24 PULG FHD 144 HZ</descripcion>
          <grupo>MONITORES</grupo>
          <marca>GHIA</marca>
          <garantia>3 ANIOS</garantia>
          <disponible>5</disponible>
          <disponibleCD>2</disponibleCD>
          <precio>2000</precio>
          <moneda>Pesos</moneda>
        </item>
      </articulos>`;

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(mockXml, { status: 200 })));

    const items = await fetchCvaCatalog({ categoria: "monitores" });
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      id: "MON-TEST-1",
      category: "MONITORES",
      categorySlug: "monitores",
    });
  });

  it("merges and deduplicates perifericos/sonido groups from CVA XML", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((url: string) => {
        const parsed = new URL(url);
        const grupo = parsed.searchParams.get("grupo") ?? "ACCESORIOS";
        const xml = `<?xml version="1.0" encoding="UTF-8"?>
          <articulos>
            <item>
              <clave>ACC-${grupo}</clave>
              <codigo_fabricante>SKU-${grupo}</codigo_fabricante>
              <descripcion>PRODUCTO ${grupo}</descripcion>
              <grupo>${grupo}</grupo>
              <marca>LOGITECH</marca>
              <garantia>1 ANO</garantia>
              <disponible>3</disponible>
              <disponibleCD>0</disponibleCD>
              <precio>400</precio>
              <moneda>Pesos</moneda>
            </item>
          </articulos>`;
        return Promise.resolve(new Response(xml, { status: 200 }));
      }),
    );

    const perifericos = await fetchCvaCatalog({ categoria: "perifericos" });
    expect(perifericos.map((i) => i.category)).toEqual([
      "MOUSE",
      "TECLADOS",
      "TECLADO Y MOUSE",
      "CONECTORES",
    ]);

    const sonido = await fetchCvaCatalog({ categoria: "sonido" });
    expect(sonido.map((i) => i.category)).toEqual([
      "BOCINAS",
      "AUDIFONOS Y MICRO",
      "AUDIFONOS",
      "MICROFONOS",
    ]);

    const accesorios = await fetchCvaCatalog({ categoria: "accesorios" });
    expect(accesorios.map((i) => i.category)).toEqual([
      "ACCESORIOS",
      "ACCESORIOS",
      "SOPORTES Y BASES P/TV/ PROYECTORES/DVD/CONSOLAS/BOCINAS/PANTALLAS/MONOTORES",
    ]);

    const filtered = await fetchCvaCatalog({ categoria: "sonido", search: "BOCINAS" });
    expect(filtered).toHaveLength(1);
    expect(filtered[0]?.category).toBe("BOCINAS");
  });
});
