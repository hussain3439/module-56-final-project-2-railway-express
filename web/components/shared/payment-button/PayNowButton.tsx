"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Loader2, LockKeyhole } from "lucide-react";

type Props = {
  status: "unpaid" | "paid" | "cancelled";
};

export default function PayNowButton({ status }: Props) {
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    setLoading(true);

    try {
      // Keep your existing payment handler here.
      alert("Payment integration coming soon.");
    } finally {
      setLoading(false);
    }
  };

  if (status === "paid") {
    return (
      <Button
        disabled
        className="h-12 w-full bg-green-100 text-green-800 hover:bg-green-100"
      >
        <LockKeyhole className="mr-2 h-4 w-4" />
        Payment Completed
      </Button>
    );
  }

  if (status === "cancelled") {
    return (
      <Button disabled className="h-12 w-full">
        Booking Cancelled
      </Button>
    );
  }

  return (
    <Button
      onClick={handlePayment}
      disabled={loading}
      className="h-12 w-full rounded-xl bg-[#174c35] text-base font-bold text-white shadow-md transition hover:bg-[#103b28]"
    >
      {loading ? (
        <>
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Processing...
        </>
      ) : (
        <>
          <LockKeyhole className="mr-2 h-4 w-4" />
          Pay Now
          <ArrowRight className="ml-2 h-4 w-4" />
        </>
      )}
    </Button>
  );
}