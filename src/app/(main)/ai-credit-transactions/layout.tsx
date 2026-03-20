import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'AI Credit Transactions',
};

export default function AiCreditTransactionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
