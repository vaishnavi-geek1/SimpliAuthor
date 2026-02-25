export type InvoiceStatus = "paid" | "due";

export type Invoice = {
  id: string;
  number: string;
  date: string;
  amount: string;
  status: InvoiceStatus;
};

export const mockInvoices: Invoice[] = [
  {
    id: "inv-001",
    number: "INV-001",
    date: "Jun 15, 2024",
    amount: "$59.00",
    status: "paid",
  },
  {
    id: "inv-002",
    number: "INV-002",
    date: "May 15, 2024",
    amount: "$59.00",
    status: "paid",
  },
  {
    id: "inv-003",
    number: "INV-003",
    date: "Apr 15, 2024",
    amount: "$29.00",
    status: "paid",
  },
  {
    id: "inv-004",
    number: "INV-004",
    date: "Mar 15, 2024",
    amount: "$29.00",
    status: "paid",
  },
  {
    id: "inv-005",
    number: "INV-005",
    date: "Feb 15, 2024",
    amount: "$29.00",
    status: "paid",
  },
];

export function getInvoiceById(id: string): Invoice | undefined {
  return mockInvoices.find((inv) => inv.id === id || inv.number === id);
}

