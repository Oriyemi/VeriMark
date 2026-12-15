
"use client";

import { useEffect, useRef, useState } from "react";
import {
  BrowserMultiFormatReader,
} from "@zxing/browser";
import {
  ScanBarcode,
  Plus,
  Minus,
  Trash2,
  Store,
  ShoppingBag,
  CheckCircle2,
  ArrowRight,
  X,
} from "lucide-react";

type Product = {
  id: string;
  barcode: string;
  product_name: string;
  unit_price: number | string;
};

type CartItem = Product & {
  quantity: number;
};

type Sale = {
  id: string;
  receiptNumber: string;
  subtotal: number;
  total: number;
};

const money = (value: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(value);

const inputClass =
  "w-full min-w-0 rounded-xl border border-[#40233D]/15 bg-[#FFF9EF] px-4 py-3.5 text-sm text-[#40233D] outline-none placeholder:text-[#40233D]/35 transition focus:border-[#FF5146] focus:ring-2 focus:ring-[#FF5146]/10";

export default function RetailPOS({
  storeName,
}: {
  storeName: string;
}) {
  const [barcode, setBarcode] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [cameraOpen, setCameraOpen] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [sale, setSale] = useState<Sale | null>(null);

  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");

  const videoRef = useRef<HTMLVideoElement>(null);

  const total = cart.reduce(
    (sum, item) => sum + Number(item.unit_price) * item.quantity,
    0
  );

  function addToCart(product: Product) {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);

      if (existing) {
        return current.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...current, { ...product, quantity: 1 }];
    });

    setMessage(`${product.product_name} added to cart.`);
    setBarcode("");
    setManualOpen(false);
  }

  async function findProduct(value: string) {
    const code = value.trim();

    if (!code) {
      setMessage("Enter or scan a product barcode.");
      return;
    }

    setLoading(true);
    setMessage("");
    setManualOpen(false);

    try {
      const response = await fetch(
        `/api/retail/products?barcode=${encodeURIComponent(code)}`
      );

      const result = await response.json();

      if (response.ok && result.product) {
        addToCart(result.product);
      } else if (response.status === 404) {
        setBarcode(code);
        setProductName("");
        setProductPrice("");
        setManualOpen(true);
        setMessage("Product not registered. Enter its name and price.");
      } else {
        setMessage(result.message || "Unable to find product.");
      }
    } catch {
      setMessage("Unable to connect. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function saveManualProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const price = Number(productPrice);

    if (!productName.trim() || !Number.isFinite(price) || price < 0) {
      setMessage("Enter a valid product name and price.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/retail/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          barcode,
          productName: productName.trim(),
          unitPrice: price,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.message || "Unable to save product.");
        return;
      }

      addToCart(result.product);
    } catch {
      setMessage("Unable to save product. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function changeQuantity(productId: string, amount: number) {
    setCart((current) =>
      current
        .map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeItem(productId: string) {
    setCart((current) => current.filter((item) => item.id !== productId));
  }

  async function completeSale() {
    if (!cart.length || loading) return;

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/retail/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((item) => ({
            productId: item.id,
            quantity: item.quantity,
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.message || "Unable to complete sale.");
        return;
      }

      setSale(result.sale);
      setCart([]);
      setManualOpen(false);
      setMessage("Sale completed successfully.");
    } catch {
      setMessage("Unable to complete sale. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!cameraOpen || !videoRef.current) return;

    const reader = new BrowserMultiFormatReader();
    let active = true;
    let controls: { stop: () => void } | undefined;

    reader
      .decodeFromVideoDevice(
        undefined,
        videoRef.current,
        (result, error, scannerControls) => {
          controls = scannerControls;

          if (active && result) {
            const code = result.getText();
            active = false;
            setCameraOpen(false);
            controls.stop();
            setBarcode(code);
            void findProduct(code);
          }
        }
      )
      .then((scannerControls) => {
        controls = scannerControls;
        if (!active) controls.stop();
      })
      .catch(() => {
        setMessage("Unable to access camera. Check camera permissions.");
        setCameraOpen(false);
      });

    return () => {
      active = false;
      controls?.stop();
    };
  }, [cameraOpen]);

  return (
    <main className="min-h-screen bg-[#FBE9CF] px-4 py-5 font-[Helvetica,Arial,sans-serif] text-[#40233D] sm:px-6 sm:py-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#FF5146]">
              <Store size={15} />
              VeriMark Retail
            </div>

            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              {storeName}
            </h1>

            <p className="mt-1 text-sm text-[#40233D]/55">
              Retail checkout terminal
            </p>
          </div>

          <div className="rounded-full border border-[#40233D]/15 bg-[#FFF9EF] px-4 py-2 text-xs font-medium text-[#40233D]/70">
            Cashier terminal
          </div>
        </header>

        {/* Notifications */}
        {message && (
          <div
            role="status"
            className="mb-5 flex items-center gap-3 rounded-xl border border-[#40233D]/10 bg-[#FFF9EF] px-4 py-3 text-sm text-[#40233D]"
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#FF5146]" />
            {message}
          </div>
        )}

        {/* Completed sale */}
        {sale && (
          <section className="mb-6 rounded-2xl bg-[#40233D] p-6 text-[#FBE9CF]">
            <div className="flex items-center gap-3">
              <CheckCircle2 size={25} className="text-[#FF5146]" />
              <h2 className="text-xl font-semibold">
                Sale completed
              </h2>
            </div>

            <p className="mt-4 text-sm text-[#FBE9CF]/60">
              Receipt number
            </p>
            <p className="mt-1 break-all font-medium">
              {sale.receiptNumber}
            </p>

            <p className="mt-5 text-sm text-[#FBE9CF]/60">
              Total paid
            </p>
            <p className="mt-1 text-3xl font-semibold">
              {money(sale.total)}
            </p>

            <button
              onClick={() => setSale(null)}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#FF5146] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#e8443a]"
            >
              Start next sale
              <ArrowRight size={16} />
            </button>
          </section>
        )}

        {/* POS workspace */}
        <div className="grid items-start gap-5 lg:grid-cols-[1.15fr_0.85fr]">

          {/* Product search */}
          <section className="rounded-[24px] border border-[#40233D]/10 bg-[#FFF9EF] p-5 sm:p-7">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FF5146]">
                  Point of sale
                </p>
                <h2 className="mt-2 text-xl font-semibold">
                  Add products
                </h2>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#40233D]/5 text-[#40233D]">
                <ScanBarcode size={21} />
              </div>
            </div>

            <form
              className="flex gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                void findProduct(barcode);
              }}
            >
              <input
                value={barcode}
                onChange={(event) => setBarcode(event.target.value)}
                placeholder="Enter product barcode"
                className={inputClass}
              />

              <button
                disabled={loading}
                className="shrink-0 rounded-xl bg-[#40233D] px-5 py-3 text-sm font-semibold text-[#FBE9CF] transition hover:bg-[#58334F] disabled:opacity-50"
              >
                Find
              </button>
            </form>

            <button
              onClick={() => {
                setCameraOpen((open) => !open);
                setMessage("");
              }}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#40233D]/20 px-4 py-3.5 text-sm font-semibold text-[#40233D] transition hover:bg-[#40233D]/5"
            >
              <ScanBarcode size={18} />
              {cameraOpen ? "Close barcode scanner" : "Scan with camera"}
            </button>

            {cameraOpen && (
              <div className="mt-5 overflow-hidden rounded-2xl bg-[#40233D]">
                <video
                  ref={videoRef}
                  className="max-h-72 w-full object-cover"
                  autoPlay
                  muted
                  playsInline
                />
                <p className="p-3 text-center text-xs text-[#FBE9CF]/75">
                  Position the product barcode inside the camera view.
                </p>
              </div>
            )}

            {/* Manual product registration */}
            {manualOpen && (
              <form
                onSubmit={saveManualProduct}
                className="mt-6 space-y-4 rounded-2xl border border-[#FF5146]/25 bg-[#FF5146]/5 p-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">
                    Register product
                  </h3>

                  <button
                    type="button"
                    onClick={() => setManualOpen(false)}
                    aria-label="Close product registration"
                    className="text-[#40233D]/50 hover:text-[#FF5146]"
                  >
                    <X size={18} />
                  </button>
                </div>

                <p className="text-xs text-[#40233D]/55">
                  Barcode: {barcode}
                </p>

                <input
                  value={productName}
                  onChange={(event) => setProductName(event.target.value)}
                  placeholder="Product name"
                  required
                  className={inputClass}
                />

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={productPrice}
                  onChange={(event) => setProductPrice(event.target.value)}
                  placeholder="Selling price (₦)"
                  required
                  className={inputClass}
                />

                <button
                  disabled={loading}
                  className="w-full rounded-full bg-[#FF5146] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#e8443a] disabled:opacity-50"
                >
                  {loading ? "Saving..." : "Save product and add to cart"}
                </button>
              </form>
            )}
          </section>

          {/* Current sale */}
          <section className="rounded-[24px] border border-[#40233D]/10 bg-[#FFF9EF] p-5 sm:p-7">
            <div className="flex items-center justify-between border-b border-[#40233D]/10 pb-5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FF5146]">
                  Transaction
                </p>
                <h2 className="mt-2 text-xl font-semibold">
                  Current sale
                </h2>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#40233D]/5">
                <ShoppingBag size={19} />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-[#40233D]/55">
              <span>Items in cart</span>
              <span>{cart.length} products</span>
            </div>

            {cart.length === 0 ? (
              <div className="py-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#40233D]/5 text-[#40233D]/50">
                  <ShoppingBag size={23} />
                </div>
                <p className="mt-4 text-sm font-medium">
                  Your cart is empty
                </p>
                <p className="mt-1 text-xs text-[#40233D]/45">
                  Scan or search for a product to begin.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-5">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="border-b border-[#40233D]/10 pb-5 last:border-0"
                  >
                    <div className="flex justify-between gap-3">
                      <div className="min-w-0">
                        <p className="break-words text-sm font-semibold">
                          {item.product_name}
                        </p>
                        <p className="mt-1 text-xs text-[#40233D]/45">
                          {item.barcode}
                        </p>
                        <p className="mt-2 text-xs text-[#40233D]/65">
                          {money(Number(item.unit_price))} each
                        </p>
                      </div>

                      <p className="shrink-0 text-sm font-semibold">
                        {money(Number(item.unit_price) * item.quantity)}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => changeQuantity(item.id, -1)}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#40233D]/20 transition hover:bg-[#40233D]/5"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>

                        <span className="min-w-4 text-center text-sm font-semibold">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() => changeQuantity(item.id, 1)}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#40233D]/20 transition hover:bg-[#40233D]/5"
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <button
                        onClick={() => removeItem(item.id)}
                        className="flex items-center gap-1.5 text-xs font-medium text-[#FF5146] transition hover:opacity-70"
                      >
                        <Trash2 size={14} />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Total */}
            <div className="mt-5 border-t border-[#40233D]/15 pt-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#40233D]/65">
                  Total
                </span>
                <span className="text-2xl font-semibold tracking-tight">
                  {money(total)}
                </span>
              </div>

              <button
                onClick={completeSale}
                disabled={cart.length === 0 || loading}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#FF5146] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#e8443a] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {loading ? "Processing..." : "Complete sale"}
                {!loading && <ArrowRight size={17} />}
              </button>

              <p className="mt-4 text-center text-[10px] leading-5 text-[#40233D]/40">
                Completing this sale records the transaction in VeriMark.
              </p>
            </div>
          </section>
        </div>

        <footer className="mt-8 text-center text-[10px] font-medium uppercase tracking-[0.2em] text-[#40233D]/35">
          Verify · Trust · Trade
        </footer>
      </div>
    </main>
  );
}
