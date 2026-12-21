import { Suspense } from 'react';
import type { Metadata } from 'next';
import { PublicShell } from '@/components/layout/PublicShell';
import { PaymentStatusClient } from '@/components/payments/PaymentStatusClient';
import { Spinner } from '@/components/loaders/Skeletons';

export const metadata: Metadata = {
  title: 'Payment Status',
};

export default function PaymentStatusPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="glass-panel mx-auto flex max-w-xl flex-col items-center rounded-3xl p-10">
              <Spinner className="h-7 w-7" />
            </div>
          }
        >
          <PaymentStatusClient />
        </Suspense>
      </section>
    </PublicShell>
  );
}
