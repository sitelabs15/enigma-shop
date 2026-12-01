import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it } from "vitest";

import { Configurator } from "@/components/site/sections";

beforeAll(() => {
  if (!("IntersectionObserver" in window)) {
    class MockIntersectionObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    Object.defineProperty(window, "IntersectionObserver", {
      writable: true,
      value: MockIntersectionObserver,
    });
  }
});

describe("Configurator", () => {
  it("hides prices, supports 'Otro' in step 1, 'Extras' checklist in step 3, and sends full selection to WhatsApp in step 4", () => {
    render(<Configurator />);

    // Step 1: "¿Para qué usarás tu PC?" without prices and with "Otro"
    expect(screen.getByText("¿Para qué usarás tu PC?")).toBeInTheDocument();
    expect(screen.queryByText(/MXN/i)).not.toBeInTheDocument();

    const otroButton = screen.getByRole("button", { name: /Otro/i });
    fireEvent.click(otroButton);

    const otherUseInput = screen.getByLabelText(/Cuéntanos para qué la necesitas/i);
    fireEvent.change(otherUseInput, { target: { value: "Arquitectura y AutoCAD" } });

    // Go to Step 2: Presupuesto (no fixed prices)
    fireEvent.click(screen.getByRole("button", { name: /Continuar/i }));
    expect(screen.getByText("Elige tu presupuesto")).toBeInTheDocument();
    expect(screen.queryByText(/\$[\d,]+ MXN/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Presupuesto balanceado/i }));

    // Go to Step 3: Extras (replaces Piezas)
    fireEvent.click(screen.getByRole("button", { name: /Continuar/i }));
    expect(screen.getByText("¿Necesitas algún extra?")).toBeInTheDocument();
    expect(screen.queryByText("Piezas")).not.toBeInTheDocument();

    for (const extra of [
      "Teclado",
      "Ratón",
      "Monitor",
      "Silla",
      "Escritorio",
      "Bocinas",
      "Impresora",
      "Gamepad",
    ]) {
      expect(screen.getByRole("checkbox", { name: extra })).toBeInTheDocument();
    }

    fireEvent.click(screen.getByRole("checkbox", { name: "Teclado" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Monitor" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Gamepad" }));

    // Go to Step 4: Resumen -> WhatsApp message, no "Agregar la PC al carrito" button
    fireEvent.click(screen.getByRole("button", { name: /Continuar/i }));
    expect(screen.getByText("Resumen de tu cotización")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Agregar la PC al carrito/i }),
    ).not.toBeInTheDocument();

    const waLink = screen.getByRole("link", { name: /Enviar cotización por WhatsApp/i });
    const href = waLink.getAttribute("href") ?? "";
    const decoded = decodeURIComponent(href);

    expect(href).toMatch(/^https:\/\/wa\.me\//);
    expect(decoded).toContain("Otro (Arquitectura y AutoCAD)");
    expect(decoded).toContain("Presupuesto balanceado");
    expect(decoded).toContain("Teclado, Monitor, Gamepad");
  });
});
