import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
  ShoppingBag,
  Sprout,
  Trash2,
  X,
} from 'lucide-react';
import { CartItem, OrderRecord, UserProfile } from '../types/store';
import { SafeImage, formatINR } from './BrandMark';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  userProfile: UserProfile;
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onPlaceOrder: (order: Omit<OrderRecord, 'id' | 'createdAt' | 'status'>) => OrderRecord;
  onGoToBuilder: () => void;
}

const FREE_SHIPPING_THRESHOLD = 1500;
const FLAT_SHIPPING_FEE = 120;

export function CartDrawer({
  open,
  items,
  userProfile,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
  onGoToBuilder,
}: CartDrawerProps) {
  const [view, setView] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [expandedHamperId, setExpandedHamperId] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const [customerName, setCustomerName] = useState(userProfile.name);
  const [email, setEmail] = useState(userProfile.email);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState(userProfile.city);
  const [pincode, setPincode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'COD'>('UPI');
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  React.useEffect(() => {
    setCustomerName((prev) => prev || userProfile.name);
    setEmail((prev) => prev || userProfile.email);
    setCity((prev) => prev || userProfile.city);
  }, [userProfile]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const total = subtotal + shipping;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const shippingProgress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const totalTrees = useMemo(
    () => items.reduce((sum, item) => sum + item.treesPlanted * item.quantity, 0),
    [items]
  );

  if (!open) return null;

  const handleClose = () => {
    if (view === 'confirmed') {
      setView('cart');
      setConfirmedOrder(null);
    }
    onClose();
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPin = pincode.trim();
    if (
      !customerName.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !city.trim() ||
      !/^[0-9]{4,10}$/.test(cleanPin)
    ) {
      setCheckoutError(
        'Please complete all required delivery details including a valid numeric PIN code.'
      );
      return;
    }
    setCheckoutError(null);
    const created = onPlaceOrder({
      customerName: customerName.trim(),
      email: email.trim() || userProfile.email,
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      pincode: cleanPin,
      paymentMethod,
      items: [...items],
      subtotal,
      shipping,
      total,
      treesPlanted: totalTrees,
    });
    setConfirmedOrder(created);
    setView('confirmed');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#18232E]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md bg-[#F9F7F2] h-full flex flex-col shadow-2xl border-l border-[#E4DFD3]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E4DFD3] flex items-center justify-between bg-[#FFFFFF]">
          <div className="flex items-center gap-2.5">
            {view === 'checkout' && (
              <button
                type="button"
                onClick={() => setView('cart')}
                aria-label="Back to bag"
                className="p-1.5 -ml-1.5 rounded-lg text-[#5E5B55] hover:bg-[#EFECE3] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-serif text-xl font-semibold text-[#1E3A5F]">
              {view === 'cart' && 'Your Gift Bag'}
              {view === 'checkout' && 'Express Gift Checkout'}
              {view === 'confirmed' && 'Order Confirmed'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close shopping bag"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5E5B55] hover:bg-[#EFECE3] hover:text-[#2B2B2B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* VIEW 1: CART ITEMS */}
        {view === 'cart' && (
          <>
            {items.length > 0 && (
              <div className="px-6 py-3 bg-[#F2EFE7] border-b border-[#E4DFD3]">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-[#2B2B2B] font-medium">
                    {remainingForFreeShipping === 0
                      ? 'Unlocked: Free Pan-India Gift Delivery'
                      : `Add ${formatINR(remainingForFreeShipping)} more for free pan-India delivery`}
                  </span>
                  <span className="tabular-nums text-[#5F7A61] font-semibold">
                    {shippingProgress}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#E4DFD3] overflow-hidden">
                  <div
                    className="h-full bg-[#1E3A5F] rounded-full transition-all duration-300"
                    style={{ width: `${shippingProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                  <div className="w-14 h-14 rounded-full bg-[#EFECE3] flex items-center justify-center text-[#1E3A5F]">
                    <ShoppingBag className="w-6 h-6" strokeWidth={1.6} />
                  </div>
                  <div>
                    <p className="font-serif text-xl font-semibold text-[#1E3A5F]">
                      Your gift bag is empty
                    </p>
                    <p className="text-xs text-[#5E5B55] mt-1.5 max-w-xs leading-relaxed">
                      Curate a custom gift box or pick one of our signature celebration hampers.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      handleClose();
                      onGoToBuilder();
                    }}
                    className="px-5 py-2.5 rounded-lg bg-[#1E3A5F] text-[#F9F7F2] text-xs font-medium cursor-pointer"
                  >
                    Build Your Own Box
                  </button>
                </div>
              ) : (
                <ul className="space-y-4">
                  {items.map((item) => {
                    const isCustom = item.type === 'custom-hamper' && item.customHamper;
                    const expanded = expandedHamperId === item.id;
                    return (
                      <li
                        key={item.id}
                        className="p-4 rounded-xl bg-[#FFFFFF] border border-[#E4DFD3] space-y-3"
                      >
                        <div className="flex gap-3.5">
                          <div className="w-20 h-20 rounded-lg overflow-hidden bg-[#EFECE3] shrink-0">
                            <SafeImage
                              src={item.image}
                              alt={item.name}
                              className={`w-full h-full object-cover ${item.imagePosition || 'object-center'}`}
                              fallbackTitle={item.name}
                            />
                          </div>

                          <div className="flex-1 min-w-0 flex flex-col justify-between">
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <h3 className="font-serif text-sm font-semibold text-[#2B2B2B] leading-snug">
                                  {item.name}
                                </h3>
                                <button
                                  type="button"
                                  onClick={() => onRemoveItem(item.id)}
                                  aria-label={`Remove ${item.name}`}
                                  className="text-[#5E5B55] hover:text-[#C86D51] p-0.5 cursor-pointer shrink-0"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <p className="text-xs text-[#5E5B55] mt-0.5 truncate">
                                {item.subtitle}
                              </p>
                            </div>

                            <div className="flex items-center justify-between pt-2">
                              <div className="inline-flex items-center border border-[#E4DFD3] rounded-md bg-[#F9F7F2]">
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(item.id, -1)}
                                  aria-label={`Decrease quantity of ${item.name}`}
                                  className="w-7 h-7 flex items-center justify-center text-[#2B2B2B] hover:bg-[#EFECE3] cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-7 text-center text-xs font-semibold tabular-nums">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onUpdateQty(item.id, 1)}
                                  aria-label={`Increase quantity of ${item.name}`}
                                  className="w-7 h-7 flex items-center justify-center text-[#2B2B2B] hover:bg-[#EFECE3] cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              <span className="text-sm font-semibold text-[#1E3A5F] tabular-nums">
                                {formatINR(item.price * item.quantity)}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Expandable Custom Hamper Details */}
                        {isCustom && item.customHamper && (
                          <div className="pt-2 border-t border-[#EFECE3]">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedHamperId(expanded ? null : item.id)
                              }
                              className="w-full flex items-center justify-between text-xs font-medium text-[#1E3A5F] cursor-pointer"
                            >
                              <span>View custom box contents & card note</span>
                              {expanded ? (
                                <ChevronUp className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5" />
                              )}
                            </button>

                            {expanded && (
                              <div className="mt-2.5 space-y-2 text-xs text-[#5E5B55] bg-[#F9F7F2] p-3 rounded-lg">
                                <p>
                                  <strong className="text-[#2B2B2B]">Box:</strong>{' '}
                                  {item.customHamper.box.name}
                                </p>
                                <div>
                                  <strong className="text-[#2B2B2B]">Gifts Inside:</strong>
                                  <ul className="mt-1 space-y-0.5 pl-3 list-disc">
                                    {item.customHamper.goodies.map(({ goodie, quantity }) => (
                                      <li key={goodie.id}>
                                        {quantity}× {goodie.name}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                                <p>
                                  <strong className="text-[#2B2B2B]">Greeting Card:</strong>{' '}
                                  {item.customHamper.card.name} — “{item.customHamper.message}” (To:{' '}
                                  {item.customHamper.recipientName})
                                </p>
                                {item.customHamper.corporateBranding && (
                                  <div className="flex items-center gap-2 pt-1">
                                    {item.customHamper.corporateLogoPreview && (
                                      <img
                                        src={item.customHamper.corporateLogoPreview}
                                        alt="Custom corporate logo"
                                        className="w-7 h-7 rounded object-contain bg-white border border-[#E4DFD3] p-0.5"
                                      />
                                    )}
                                    <span className="text-[#5F7A61] font-medium">
                                      Branded Sleeve Included
                                      {item.customHamper.corporateLogoName
                                        ? ` (${item.customHamper.corporateLogoName})`
                                        : ''}
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-[#E4DFD3] bg-[#FFFFFF] space-y-4">
                <div className="flex items-center justify-between text-xs text-[#5F7A61] font-medium bg-[#F2EFE7] px-3.5 py-2.5 rounded-lg">
                  <span className="inline-flex items-center gap-1.5">
                    <Sprout className="w-4 h-4" />
                    Plant a Tree Included
                  </span>
                  <span className="tabular-nums">
                    +{totalTrees} Native {totalTrees === 1 ? 'Tree' : 'Trees'}
                  </span>
                </div>

                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#5E5B55]">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#5E5B55]">
                    <span>Pan-India Gift Delivery</span>
                    <span className="tabular-nums">
                      {shipping === 0 ? 'Free' : formatINR(shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between font-semibold text-[#1E3A5F] text-base pt-2 border-t border-[#EFECE3]">
                    <span>Total</span>
                    <span className="font-serif text-xl tabular-nums">{formatINR(total)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setView('checkout')}
                  className="w-full py-3.5 px-5 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-[#F9F7F2] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  Proceed to Checkout
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}

        {/* VIEW 2: CHECKOUT FORM */}
        {view === 'checkout' && (
          <form
            onSubmit={handleCheckoutSubmit}
            className="flex-1 flex flex-col overflow-hidden"
            noValidate
          >
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
              {checkoutError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-[#FDF3EF] border border-[#C86D51]/40 text-xs text-[#9C4429]"
                >
                  {checkoutError}
                </div>
              )}

              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-medium text-[#2B2B2B] mb-1"
                >
                  Full Name *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4DFD3] bg-[#FFFFFF] text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-xs font-medium text-[#2B2B2B] mb-1"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4DFD3] bg-[#FFFFFF] text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="checkout-email"
                    className="block text-xs font-medium text-[#2B2B2B] mb-1"
                  >
                    Email
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4DFD3] bg-[#FFFFFF] text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-medium text-[#2B2B2B] mb-1"
                >
                  Delivery Address *
                </label>
                <textarea
                  id="checkout-address"
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House/Flat no., Street, Landmark"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4DFD3] bg-[#FFFFFF] text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="checkout-city"
                    className="block text-xs font-medium text-[#2B2B2B] mb-1"
                  >
                    City *
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4DFD3] bg-[#FFFFFF] text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="checkout-pin"
                    className="block text-xs font-medium text-[#2B2B2B] mb-1"
                  >
                    PIN Code *
                  </label>
                  <input
                    id="checkout-pin"
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="560038"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E4DFD3] bg-[#FFFFFF] text-sm tabular-nums"
                  />
                </div>
              </div>

              <div className="pt-2">
                <p className="text-xs font-medium text-[#2B2B2B] mb-2">
                  Payment Method
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(['UPI', 'Card', 'COD'] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setPaymentMethod(method)}
                      className={`py-2.5 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                        paymentMethod === method
                          ? 'bg-[#1E3A5F] text-[#F9F7F2] border-[#1E3A5F]'
                          : 'bg-[#FFFFFF] text-[#2B2B2B] border-[#E4DFD3] hover:border-[#1E3A5F]'
                      }`}
                    >
                      {method === 'COD' ? 'Cash on Delivery' : method}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-[#E4DFD3] bg-[#FFFFFF] space-y-3">
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-[#5E5B55]">
                  Payable ({paymentMethod})
                </span>
                <span className="font-serif text-xl font-semibold text-[#1E3A5F] tabular-nums">
                  {formatINR(total)}
                </span>
              </div>
              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-lg bg-[#1E3A5F] hover:bg-[#162C49] text-[#F9F7F2] text-sm font-medium transition-colors cursor-pointer"
              >
                Place Gift Order
              </button>
            </div>
          </form>
        )}

        {/* VIEW 3: ORDER CONFIRMED RECEIPT */}
        {view === 'confirmed' && confirmedOrder && (
          <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6">
            <div className="text-center space-y-2.5">
              <CheckCircle2 className="w-12 h-12 text-[#5F7A61] mx-auto" strokeWidth={1.6} />
              <p className="text-xs font-medium text-[#5F7A61] tabular-nums">
                Order #{confirmedOrder.id} Confirmed
              </p>
              <h3 className="font-serif text-2xl font-semibold text-[#1E3A5F]">
                Preparing Your Gift Dispatch
              </h3>
              <p className="text-xs text-[#5E5B55] leading-relaxed">
                Thank you, {confirmedOrder.customerName}. Your order has been saved to your account, and {confirmedOrder.treesPlanted}{' '}
                {confirmedOrder.treesPlanted === 1 ? 'native tree is' : 'native trees are'} scheduled to be planted in your honor.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#FFFFFF] border border-[#E4DFD3] space-y-3 text-xs">
              <div className="flex justify-between pb-2 border-b border-[#EFECE3]">
                <span className="text-[#5E5B55]">Delivery Destination</span>
                <span className="font-medium text-[#2B2B2B] text-right">
                  {confirmedOrder.city} — {confirmedOrder.pincode}
                </span>
              </div>
              <div className="flex justify-between pb-2 border-b border-[#EFECE3]">
                <span className="text-[#5E5B55]">Payment Mode</span>
                <span className="font-medium text-[#2B2B2B]">
                  {confirmedOrder.paymentMethod}
                </span>
              </div>
              <div className="flex justify-between pb-2 border-b border-[#EFECE3]">
                <span className="text-[#5E5B55]">Tree Grove Gift</span>
                <span className="font-medium text-[#5F7A61] tabular-nums">
                  +{confirmedOrder.treesPlanted} Native {confirmedOrder.treesPlanted === 1 ? 'Tree' : 'Trees'} Planted
                </span>
              </div>
              <div className="flex justify-between pt-1 text-sm font-semibold text-[#1E3A5F]">
                <span>Total Paid</span>
                <span className="tabular-nums">{formatINR(confirmedOrder.total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="w-full py-3 rounded-lg bg-[#1E3A5F] text-[#F9F7F2] text-sm font-medium cursor-pointer"
            >
              Continue Exploring
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
