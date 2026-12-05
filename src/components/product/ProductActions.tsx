"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useCart } from "@/hooks/useCart";
import { flyToCart, pulseCartIcon } from "@/lib/fly-to-cart";
import { Button } from "@/components/ui/button";

export default function ProductActions(p: {
  livestockId: string; slug: string; name: string; type: string;
  purpose?: "QURBAN"|"AQIQAH"|"BOTH"; price: number; image: string; weightKg: number; stock: number;
}) {
  const router = useRouter();
  const { addItem } = useCart();

  if (p.stock <= 0) {
    return (
      <div className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-app border-t border-primary/10 bg-surface p-4 safe-bottom">
        <Button disabled fullWidth>Stok Habis</Button>
      </div>
    );
  }

  const addToCart = (fromEl?: HTMLElement | null) => {
    addItem({ livestockId: p.livestockId, slug: p.slug, name: p.name, type: p.type, purpose:p.purpose, stock:p.stock, price: p.price, image: p.image, weightKg: p.weightKg });
    if (fromEl && !flyToCart(p.image, fromEl)) pulseCartIcon();
    toast.success(`${p.name} masuk keranjang`);
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-w-app gap-3 border-t border-primary/10 bg-surface p-4 safe-bottom">
      <Button variant="outline" fullWidth={false} className="flex-1" onClick={(e) => addToCart(e.currentTarget)}>
        + Keranjang
      </Button>
      <Button className="flex-1" onClick={(e) => { addToCart(e.currentTarget); router.push("/checkout"); }}>
        Pesan Sekarang
      </Button>
    </div>
  );
}
