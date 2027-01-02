import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ReceiptText } from "lucide-react";
import { getSandboxTransactions } from "@/features/sandbox/sandbox-service";
import {
  formatInr,
  SandboxPageTop,
} from "@/features/sandbox/sandbox-ui";

export const metadata: Metadata = {
  title: "Sandbox transaction history",
  description: "Review simulated portfolio activity.",
};
export default async function SandboxTransactionsPage() {
  const transactions = await getSandboxTransactions();
  if (!transactions)
    return (
      <section className="sandbox-empty">
        <h2>History unavailable</h2>
        <p>Sign in to access this private simulation history.</p>
      </section>
    );
  return (
    <div className="sandbox-page">
      <SandboxPageTop
        eyebrow="SIMULATED ACTIVITY"
        title="Transaction history"
        detail="A private record of virtual portfolio changes. These are not financial transactions."
        active="transactions"
      />
      {transactions.length ? (
        <div className="sandbox-panel sandbox-table-wrap">
          <table className="sandbox-table">
            <caption className="sandbox-visually-hidden">
              Sandbox simulated transaction history
            </caption>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Simulation</th>
                <th scope="col">Asset</th>
                <th scope="col">Units</th>
                <th scope="col">Sample price</th>
                <th scope="col">Fee estimate</th>
                <th scope="col">Virtual cash after</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td>{new Date(transaction.executedAt).toLocaleString()}</td>
                  <td>
                    <span
                      className={`sandbox-tx-type tx-${transaction.txType}`}
                    >
                      {transaction.txType}
                    </span>
                  </td>
                  <td>
                    {transaction.symbolSnapshot ? (
                      <Link
                        href={`/sandbox/assets/${transaction.symbolSnapshot}`}
                      >
                        {transaction.symbolSnapshot}
                      </Link>
                    ) : (
                      <span>Virtual balance seed</span>
                    )}
                  </td>
                  <td>
                    {transaction.units
                      ? transaction.units.toLocaleString("en-IN", {
                          maximumFractionDigits: 6,
                        })
                      : "—"}
                  </td>
                  <td>
                    {transaction.unitPriceInr
                      ? formatInr(transaction.unitPriceInr)
                      : "—"}
                  </td>
                  <td>{formatInr(transaction.feeInr)}</td>
                  <td>{formatInr(transaction.cashAfterInr)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <section className="sandbox-panel sandbox-empty">
          <span className="sandbox-empty-icon">
            <ReceiptText size={19} />
          </span>
          <h2>No simulations yet</h2>
          <p>
            Explore an asset and submit a virtual transaction to create a
            private history record.
          </p>
          <Link className="ui-button ui-button-primary" href="/sandbox/assets">
            Explore assets <ArrowRight size={15} />
          </Link>
        </section>
      )}
      <p className="sandbox-caption">
        Stored in the development preview&apos;s in-memory adapter. Refreshing the
        server may reset this history.
      </p>
    </div>
  );
}
