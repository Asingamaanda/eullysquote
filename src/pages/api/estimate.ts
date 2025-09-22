import type { NextApiRequest, NextApiResponse } from "next";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const { item = "cake_large", qty = "1" } = req.query;
  const q = Number(qty) || 1;

  const priceList: Record<string, number> = {
    cake_large: 450,
    cake_small: 220,
  };

  const unit = priceList[item as string] ?? 0;
  const subtotal = unit * q;
  const vat = subtotal * 0.15;
  const total = subtotal + vat;

  res.status(200).json({ item, qty: q, unit, subtotal, vat, total });
}
