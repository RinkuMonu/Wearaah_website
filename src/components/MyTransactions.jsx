import React, { useEffect, useState } from "react";
import { FiCheckCircle, FiXCircle, FiClock, FiShoppingBag, FiCreditCard } from "react-icons/fi";
import api from "./service/axios";

const STATUS_BADGE = {
  paid: "bg-emerald-100 text-emerald-800 border-emerald-200",
  failed: "bg-rose-100 text-rose-800 border-rose-200",
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  refunded: "bg-slate-100 text-slate-800 border-slate-200",
};

const STATUS_LABEL = {
  paid: "Paid",
  failed: "Failed",
  pending: "Pending",
  refunded: "Refunded",
};

export default function MyTransactions() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState({
    totalOrders: 0,
    totalProductsBought: 0,
    successfulPayments: 0,
    failedPayments: 0,
    pendingPayments: 0,
    totalSpent: 0,
  });
  const [transactions, setTransactions] = useState([]);

  const fetchTransactions = async (status = statusFilter) => {
    try {
      setLoading(true);
      setError("");
      const res = await api.get("/order/my-transactions", {
        params: { status, limit: 50 },
      });
      if (res.data?.success) {
        setSummary(res.data.summary || summary);
        setTransactions(res.data.transactions || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load transactions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions(statusFilter);
  }, [statusFilter]);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Payment Transactions</h2>
            <p className="text-xs text-gray-500">
              All successful, failed, and pending payment records &amp; products purchased.
            </p>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white"
          >
            <option value="all">All Transactions</option>
            <option value="paid">Paid / Succeeded</option>
            <option value="failed">Failed</option>
            <option value="pending">Pending</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        <style>{`
          @keyframes txnFadeUp {
            from {
              opacity: 0;
              transform: translateY(14px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          .txn-fade-up {
            animation: txnFadeUp 0.5s ease-out both;
          }
          .txn-fade-up-delay {
            animation: txnFadeUp 0.55s ease-out 0.1s both;
          }
        `}</style>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 txn-fade-up">
          <div className="p-3 sm:p-4 rounded-xl border border-blue-100 bg-blue-50/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-center justify-between text-xs text-blue-700 font-medium">
              <span>Products Bought</span>
              <FiShoppingBag className="shrink-0" />
            </div>
            <p className="mt-1 text-xl sm:text-2xl font-bold text-gray-900">{summary.totalProductsBought}</p>
          </div>

          <div className="p-3 sm:p-4 rounded-xl border border-emerald-100 bg-emerald-50/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-center justify-between text-xs text-emerald-700 font-medium">
              <span>Successful Payments</span>
              <FiCheckCircle className="shrink-0" />
            </div>
            <p className="mt-1 text-xl sm:text-2xl font-bold text-gray-900">{summary.successfulPayments}</p>
          </div>

          <div className="p-3 sm:p-4 rounded-xl border border-rose-100 bg-rose-50/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-center justify-between text-xs text-rose-700 font-medium">
              <span>Failed Payments</span>
              <FiXCircle className="shrink-0" />
            </div>
            <p className="mt-1 text-xl sm:text-2xl font-bold text-gray-900">{summary.failedPayments}</p>
          </div>

          <div className="p-3 sm:p-4 rounded-xl border border-blue-100 bg-blue-50/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-center justify-between text-xs text-[#102A55] font-medium">
              <span>Total Spent</span>
              <FiCreditCard className="shrink-0" />
            </div>
            <p className="mt-1 text-xl sm:text-2xl font-bold text-gray-900">
              ₹{Number(summary.totalSpent || 0).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-sm text-gray-500">
          Loading transactions...
        </div>
      ) : error ? (
        <div className="bg-white border border-rose-200 rounded-2xl p-8 text-center">
          <p className="text-sm text-rose-600 mb-3">{error}</p>
          <button
            onClick={() => fetchTransactions(statusFilter)}
            className="px-4 py-2 bg-black text-white text-xs rounded-lg"
          >
            Retry
          </button>
        </div>
      ) : transactions.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-sm text-gray-500">
          No transactions found for this filter.
        </div>
      ) : (
        <div className="space-y-3">
          {transactions.map((txn) => (
            <div
              key={txn.id}
              className="bg-white border border-gray-200 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col gap-3 txn-fade-up-delay transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:border-blue-200"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold bg-gray-100 text-gray-800 px-2.5 py-1 rounded-md">
                    {txn.orderNumber}
                  </span>
                  <span className="font-mono text-xs text-gray-500 break-all">
                    TXN: {txn.transactionId}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                      STATUS_BADGE[txn.paymentStatus] || STATUS_BADGE.pending
                    }`}
                  >
                    {STATUS_LABEL[txn.paymentStatus] || txn.paymentStatus}
                  </span>
                  <span className="text-sm font-bold text-gray-900">
                    ₹{Number(txn.amount || 0).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600">
                <div>
                  <span className="font-medium text-gray-800">
                    {txn.itemsCount} product{txn.itemsCount === 1 ? "" : "s"} bought:
                  </span>{" "}
                  {txn.items
                    .map((it) => `${it.productName} (x${it.quantity})`)
                    .join(", ")}
                </div>
                <div className="flex items-center gap-2 text-gray-500">
                  <span>
                    {txn.paymentGateway} • {txn.paymentMode}
                  </span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <FiClock className="text-[11px]" />
                    {new Date(txn.createdAt).toLocaleString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>

              {txn.responseMessage && (
                <div className="text-xs text-gray-500 bg-gray-50 rounded-lg px-3 py-1.5">
                  Gateway note: {txn.responseMessage}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
