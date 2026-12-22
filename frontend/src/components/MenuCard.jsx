import { Plus, Minus, ShoppingCart, Leaf, CheckCircle, AlertCircle, X, Utensils, Truck, QrCode } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useCartStore } from '../store/cart.store.js';
import { formatCurrency } from '../lib/utils.js';
import { useState } from 'react';
import { Link } from 'react-router-dom';

// context: 'TABLE' = on /menu page, 'DELIVERY' = on /delivery page, null = generic
function OrderMethodModal({ onClose, context }) {
  return createPortal(
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4"
      style={{ animation: 'fadeIn 0.2s ease-out' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="bg-white rounded-3xl w-full max-w-sm shadow-2xl border border-green-100 relative overflow-hidden"
        style={{ animation: 'scaleIn 0.25s ease-out' }}
      >
        {/* Top accent bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#006633] via-emerald-500 to-[#006633]" />

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-xl flex items-center justify-center transition-colors z-10"
        >
          <X size={16} className="text-gray-500" />
        </button>

        <div className="px-6 pt-7 pb-6">

          {/* TABLE context: user is on /menu but hasn't scanned a QR */}
          {context === 'TABLE' && (
            <>
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-[#006633]/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border-2 border-[#006633]/20">
                  <QrCode size={28} className="text-[#006633]" />
                </div>
                <h2 className="text-xl font-extrabold text-gray-800">Scan your table QR</h2>
                <p className="text-sm text-gray-500 mt-1.5 leading-snug">
                  To order from the table menu, you need to<br />
                  scan the QR code on your table first.
                </p>
              </div>
              <div className="space-y-3">
                <Link
                  to="/"
                  onClick={onClose}
                  state={{ openOrderModal: true }}
                  className="group flex items-center gap-4 p-4 border-2 border-[#006633]/20 hover:border-[#006633] rounded-2xl transition-all duration-200 hover:bg-[#f0f5f0]"
                >
                  <div className="w-12 h-12 bg-[#006633] rounded-xl flex items-center justify-center shadow-lg shadow-[#006633]/20 flex-shrink-0">
                    <QrCode size={22} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-gray-800">Scan Table QR Code</p>
                    <p className="text-xs text-gray-400 mt-0.5">Go to home page to scan your table</p>
                  </div>
                </Link>
                <Link
                  to="/delivery"
                  onClick={onClose}
                  className="group flex items-center gap-4 p-4 border-2 border-blue-100 hover:border-blue-400 rounded-2xl transition-all duration-200 hover:bg-blue-50"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200 flex-shrink-0">
                    <Truck size={22} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-gray-800">Switch to Delivery</p>
                    <p className="text-xs text-gray-400 mt-0.5">Order for delivery instead</p>
                  </div>
                </Link>
              </div>
            </>
          )}

          {/* DELIVERY context: user is on /delivery but hasn't started delivery flow */}
          {context === 'DELIVERY' && (
            <>
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border-2 border-blue-200">
                  <Truck size={28} className="text-blue-500" />
                </div>
                <h2 className="text-xl font-extrabold text-gray-800">Start a delivery order</h2>
                <p className="text-sm text-gray-500 mt-1.5 leading-snug">
                  To add items, please start your order<br />
                  from the delivery page.
                </p>
              </div>
              <div className="space-y-3">
                <Link
                  to="/delivery"
                  onClick={onClose}
                  className="group flex items-center gap-4 p-4 border-2 border-blue-100 hover:border-blue-400 rounded-2xl transition-all duration-200 hover:bg-blue-50"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200 flex-shrink-0">
                    <Truck size={22} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-gray-800">Go to Delivery Page</p>
                    <p className="text-xs text-gray-400 mt-0.5">Start your delivery order there</p>
                  </div>
                </Link>
                <Link
                  to="/"
                  onClick={onClose}
                  state={{ openOrderModal: true }}
                  className="group flex items-center gap-4 p-4 border-2 border-[#006633]/20 hover:border-[#006633] rounded-2xl transition-all duration-200 hover:bg-[#f0f5f0]"
                >
                  <div className="w-12 h-12 bg-[#006633] rounded-xl flex items-center justify-center shadow-lg shadow-[#006633]/20 flex-shrink-0">
                    <Utensils size={22} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-gray-800">Dine In Instead</p>
                    <p className="text-xs text-gray-400 mt-0.5">Scan your table QR to order</p>
                  </div>
                </Link>
              </div>
            </>
          )}

          {/* Generic fallback (no context) */}
          {!context && (
            <>
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-4 border-2 border-amber-200">
                  <ShoppingCart size={28} className="text-amber-500" />
                </div>
                <h2 className="text-xl font-extrabold text-gray-800">Choose how to order</h2>
                <p className="text-sm text-gray-500 mt-1.5 leading-snug">
                  Please select an ordering method before<br />adding items to your cart.
                </p>
              </div>
              <div className="space-y-3">
                <Link
                  to="/"
                  onClick={onClose}
                  state={{ openOrderModal: true }}
                  className="group flex items-center gap-4 p-4 border-2 border-[#006633]/20 hover:border-[#006633] rounded-2xl transition-all duration-200 hover:bg-[#f0f5f0]"
                >
                  <div className="w-12 h-12 bg-[#006633] rounded-xl flex items-center justify-center shadow-lg shadow-[#006633]/20 flex-shrink-0">
                    <Utensils size={22} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-gray-800">🍽️ Dine In</p>
                    <p className="text-xs text-gray-400 mt-0.5">Scan your table QR or enter table code</p>
                  </div>
                  <QrCode size={18} className="text-gray-300 group-hover:text-[#006633] transition-colors flex-shrink-0" />
                </Link>
                <Link
                  to="/delivery"
                  onClick={onClose}
                  className="group flex items-center gap-4 p-4 border-2 border-blue-100 hover:border-blue-400 rounded-2xl transition-all duration-200 hover:bg-blue-50"
                >
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-200 flex-shrink-0">
                    <Truck size={22} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-gray-800">🚴 Delivery</p>
                    <p className="text-xs text-gray-400 mt-0.5">Deliver to your location</p>
                  </div>
                </Link>
              </div>
            </>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn  { from { opacity: 0; }                         to { opacity: 1; } }
        @keyframes scaleIn { from { opacity: 0; transform: scale(0.92); } to { opacity: 1; transform: scale(1); } }
      `}</style>
    </div>,
    document.body
  );
}

export default function MenuCard({ item, viewMode = 'grid', canOrder = true, context = null }) {
  const { items, addItem, updateQuantity } = useCartStore();
  const [isHovered, setIsHovered] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const cartItem = items.find((i) => i.menuItemId === item.id);
  const qty = cartItem?.quantity || 0;

  // Single handler — blocks add and shows modal when ordering context not set
  const handleAddToCart = (e) => {
    e?.stopPropagation();
    if (!canOrder) {
      setShowModal(true);
      return;
    }
    addItem(item);
  };

  const handleUpdateQuantity = (newQty) => {
    updateQuantity(item.id, newQty);
  };

  // ── LIST VIEW ──────────────────────────────────────────────────────────────
  if (viewMode === 'list') {
    return (
      <>
        {showModal && <OrderMethodModal onClose={() => setShowModal(false)} context={context} />}
        <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg shadow-[#006633]/5 border border-[#006633]/10 hover:shadow-xl hover:shadow-[#006633]/10 transition-all duration-300 hover:-translate-y-1 overflow-hidden group">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 sm:p-5">
            {/* Thumbnail */}
            <div className="relative w-full sm:w-24 sm:h-24 flex-shrink-0">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-32 sm:h-24 object-cover rounded-xl sm:rounded-2xl group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-32 sm:h-24 bg-gradient-to-br from-[#006633]/10 to-[#004d26]/10 rounded-xl sm:rounded-2xl flex items-center justify-center text-4xl">
                  🍔
                </div>
              )}
              {!item.isAvailable && (
                <div className="absolute inset-0 bg-black/50 rounded-xl sm:rounded-2xl flex items-center justify-center">
                  <span className="bg-red-500 text-white font-bold text-xs px-3 py-1.5 rounded-full shadow-lg">
                    Unavailable
                  </span>
                </div>
              )}
              {item.isAvailable && (
                <div className="absolute top-2 right-2 bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-lg flex items-center gap-0.5">
                  <CheckCircle size={10} />
                  Available
                </div>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0 w-full">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <h3 className="font-bold text-gray-800 text-sm sm:text-base truncate">{item.name}</h3>
                  <p className="text-xs text-gray-400 truncate">{item.category?.name || 'Uncategorized'}</p>
                  {item.description && (
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">{item.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#006633] to-[#004d26] whitespace-nowrap">
                    {formatCurrency(item.price)}
                  </span>
                  {item.isAvailable && (
                    canOrder && qty > 0 ? (
                      <div className="flex items-center gap-2 bg-[#f8faf8] rounded-xl border border-[#006633]/10 p-1">
                        <button
                          onClick={() => handleUpdateQuantity(qty - 1)}
                          className="w-8 h-8 flex items-center justify-center bg-gray-200 hover:bg-gray-300 rounded-lg transition-all hover:scale-110"
                        >
                          <Minus size={14} className="text-gray-600" />
                        </button>
                        <span className="w-8 text-center font-bold text-[#006633] text-sm">{qty}</span>
                        <button
                          onClick={() => handleUpdateQuantity(qty + 1)}
                          className="w-8 h-8 flex items-center justify-center bg-[#006633] hover:bg-[#004d26] text-white rounded-lg transition-all hover:scale-110 shadow-lg shadow-[#006633]/20"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={handleAddToCart}
                        className="bg-[#006633] hover:bg-[#004d26] text-white font-bold px-4 py-2 rounded-xl transition-all duration-200 shadow-lg shadow-[#006633]/20 hover:shadow-[#006633]/30 flex items-center gap-1.5 text-sm group-hover:scale-105"
                      >
                        <Plus size={16} />
                        Add
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // ── GRID VIEW (default) ────────────────────────────────────────────────────
  return (
    <>
      {showModal && <OrderMethodModal onClose={() => setShowModal(false)} context={context} />}
      <div
        className="bg-white rounded-xl sm:rounded-2xl shadow-lg shadow-[#006633]/5 border border-[#006633]/10 hover:shadow-xl hover:shadow-[#006633]/10 transition-all duration-300 hover:-translate-y-2 overflow-hidden group"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Image */}
        <div className="relative overflow-hidden">
          {item.image ? (
            <img
              src={item.image}
              alt={item.name}
              className="w-full h-40 sm:h-48 object-cover group-hover:scale-110 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-40 sm:h-48 bg-gradient-to-br from-[#006633]/10 to-[#004d26]/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
              <span className="text-5xl">🍔</span>
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {item.isAvailable && (
              <span className="bg-green-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-lg flex items-center gap-1">
                <CheckCircle size={10} />
                Available
              </span>
            )}
            {item.popular && (
              <span className="bg-yellow-400 text-gray-800 text-[10px] font-bold px-2.5 py-1 rounded-full shadow-lg flex items-center gap-1">
                ⭐ Popular
              </span>
            )}
            {item.new && (
              <span className="bg-blue-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-lg flex items-center gap-1">
                🆕 New
              </span>
            )}
          </div>

          {!item.isAvailable && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
              <span className="bg-red-500 text-white font-bold text-sm px-4 py-2 rounded-full shadow-lg flex items-center gap-2">
                <AlertCircle size={16} />
                Unavailable
              </span>
            </div>
          )}

          {/* Hover quick-add overlay — shown for all available items, triggers modal if no context */}
          {item.isAvailable && qty === 0 && (
            <div
              className={`absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end justify-center pb-4 transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}
            >
              <button
                onClick={handleAddToCart}
                className="bg-white text-[#006633] font-bold px-6 py-2.5 rounded-xl shadow-xl hover:scale-105 transition-all duration-200 flex items-center gap-2 text-sm"
              >
                <ShoppingCart size={16} />
                Add to Cart
              </button>
            </div>
          )}
        </div>

        {/* Card body */}
        <div className="p-4 sm:p-5 flex flex-col flex-1">
          {item.category?.name && (
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">
              {item.category.name}
            </p>
          )}

          <h3 className="font-bold text-gray-800 text-base sm:text-lg mt-0.5 truncate group-hover:text-[#006633] transition-colors">
            {item.name}
          </h3>

          {item.description && (
            <p className="text-sm text-gray-500 mt-1 line-clamp-2 flex-1">
              {item.description}
            </p>
          )}

          {/* Price & action row */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#006633]/10">
            <div>
              <span className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#006633] to-[#004d26]">
                {formatCurrency(item.price)}
              </span>
              {item.originalPrice && (
                <span className="text-sm text-gray-400 line-through ml-2">
                  {formatCurrency(item.originalPrice)}
                </span>
              )}
            </div>

            {item.isAvailable && (
              canOrder && qty > 0 ? (
                <div className="flex items-center gap-2 bg-[#f8faf8] rounded-xl border border-[#006633]/10 p-1 shadow-sm">
                  <button
                    onClick={() => handleUpdateQuantity(qty - 1)}
                    className="w-8 h-8 flex items-center justify-center bg-gray-200 hover:bg-gray-300 rounded-lg transition-all hover:scale-110"
                  >
                    <Minus size={14} className="text-gray-600" />
                  </button>
                  <span className="w-8 text-center font-bold text-[#006633] text-sm">{qty}</span>
                  <button
                    onClick={() => handleUpdateQuantity(qty + 1)}
                    className="w-8 h-8 flex items-center justify-center bg-[#006633] hover:bg-[#004d26] text-white rounded-lg transition-all hover:scale-110 shadow-lg shadow-[#006633]/20"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              ) : (
                // "+ Add" button — always visible, triggers modal if no context
                <button
                  onClick={handleAddToCart}
                  className="bg-[#006633] hover:bg-[#004d26] text-white font-bold px-4 py-2 rounded-xl transition-all duration-200 shadow-lg shadow-[#006633]/20 hover:shadow-[#006633]/30 flex items-center gap-1.5 text-sm group-hover:scale-105"
                >
                  <Plus size={16} />
                  Add
                </button>
              )
            )}
          </div>

          {/* Footer */}
          <div className="mt-2 flex items-center justify-between text-[10px] text-gray-400">
            <div className="flex items-center gap-1">
              <Leaf size={10} className="text-[#006633]" />
              <span>Fresh</span>
            </div>
            {canOrder && qty > 0 && (
              <span className="text-[#006633] font-semibold flex items-center gap-1">
                <CheckCircle size={10} />
                {qty} in cart
              </span>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
