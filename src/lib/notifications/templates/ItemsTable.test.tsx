import { render, screen } from "@testing-library/react";
import { ItemsTable } from "./ItemsTable";

describe("ItemsTable", () => {
  it("shows the box size column between product and boxes", () => {
    render(
      <ItemsTable items={[{ productName: "Shiraz", qtyPerBox: 12, boxes: 2, extraUnits: 1 }]} />,
    );

    const product = screen.getByText("Product");
    const boxSize = screen.getByText("Box size");
    const boxes = screen.getByText("Boxes");
    expect(product.compareDocumentPosition(boxSize)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(boxSize.compareDocumentPosition(boxes)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("shows the product's box size in each row", () => {
    render(
      <ItemsTable items={[{ productName: "Shiraz", qtyPerBox: 12, boxes: 2, extraUnits: 1 }]} />,
    );

    expect(screen.getByText("12 per box")).toBeInTheDocument();
  });

  it("shows a dash when the box size is unknown", () => {
    render(
      <ItemsTable items={[{ productName: "Shiraz", qtyPerBox: null, boxes: 2, extraUnits: 1 }]} />,
    );

    expect(screen.getByText("-")).toBeInTheDocument();
  });
});
