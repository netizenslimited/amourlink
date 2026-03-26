import { Router, type IRouter } from "express";

const router: IRouter = Router();

router.post("/verify", async (req, res) => {
  const { reference } = req.body as { reference?: string };

  if (!reference) {
    res.status(400).json({ error: "Reference is required" });
    return;
  }

  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) {
    req.log.error("PAYSTACK_SECRET_KEY not set");
    res.status(500).json({ error: "Payment service not configured" });
    return;
  }

  try {
    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    const data = (await response.json()) as {
      status: boolean;
      data?: {
        status: string;
        amount: number;
        currency: string;
        customer?: { email: string };
      };
    };

    if (!data.status || data.data?.status !== "success") {
      res.json({
        success: false,
        status: data.data?.status || "failed",
      });
      return;
    }

    res.json({
      success: true,
      status: data.data.status,
      amount: data.data.amount / 100,
      currency: data.data.currency,
      email: data.data.customer?.email || "",
    });
  } catch (err) {
    req.log.error({ err }, "Payment verification error");
    res.status(500).json({ error: "Payment verification failed" });
  }
});

export default router;
