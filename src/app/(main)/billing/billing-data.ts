export type InvoiceStatus = "paid" | "due";

export type Invoice = {
  id: string;
  number: string;
  date: string;
  amount: string;
  status: InvoiceStatus;
};

export const mockInvoices: Invoice[] = [];

export function getInvoiceById(id: string): Invoice | undefined {
  return mockInvoices.find((inv) => inv.id === id || inv.number === id);
}

