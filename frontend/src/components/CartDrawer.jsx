import { X, Minus, Plus, Trash2, ShoppingBag, Leaf, CreditCard, ArrowRight } from 'lucide-react';
import { useCartStore } from '../store/cart.store.js';
import { formatCurrency } from '../lib/utils.js';

export default function CartDrawer({ open, onClose, onCheckout }) {
  const { items, updateQuantity, removeItem, clearCart } = useCartStore();
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 animate-fadeIn" 
        onClick={onClose} 
      />
      
      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-sm bg-white z-50 shadow-2xl flex flex-col animate-slideIn">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-[#006633]/10 bg-gradient-to-r from-white to-[#f8faf8]">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-gradient-to-br from-[#006633] to-[#004d26] rounded-xl flex items-center justify-center shadow-lg shadow-[#006633]/20">
              <ShoppingBag size={18} className="text-white" />
            </div>
            <div>
              <h2 className="font-bold text-gray-800 text-base sm:text-lg">
                Your Cart
              </h2>
              {itemCount > 0 && (
                <p className="text-xs text-gray-400">{itemCount} {itemCount === 1 ? 'item' : 'items'}</p>
              )}
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-[#f0f5f0] rounded-xl transition-all duration-200 hover:scale-110"
          >
            <X size={18} className="text-gray-500" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 scrollbar-thin">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <div className="w-24 h-24 bg-[#f0f5f0] rounded-full flex items-center justify-center mb-4">
                <ShoppingBag size={48} className="text-[#006633]/30" />
              </div>
              <h3 className="font-bold text-gray-700 text-lg">Your cart is empty</h3>
              <p className="text-sm text-gray-400 mt-1 max-w-xs">
                Looks like you haven't added any items to your cart yet.
                Browse our menu and add your favorites!
              </p>
              <button 
                onClick={onClose} 
                className="mt-4 px-6 py-2.5 bg-[#006633] text-white rounded-xl hover:bg-[#004d26] transition-colors shadow-lg shadow-[#006633]/20 text-sm font-semibold"
              >
                Browse Menu
              </button>
            </div>
          ) : (
            items.map((item, index) => (
              <div 
                key={item.menuItemId} 
                className="flex items-center gap-3 p-3 bg-[#f8faf8] rounded-xl border border-[#006633]/5 hover:border-[#006633]/20 transition-all duration-200 hover:shadow-md group animate-fadeInUp"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                {/* Image */}
                {item.image ? (
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className="w-14 h-14 sm:w-16 sm:h-16 object-cover rounded-xl border border-[#006633]/10 flex-shrink-0" 
                  />
                ) : (
                  <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-[#006633]/10 to-[#004d26]/10 rounded-xl flex items-center justify-center text-3xl flex-shrink-0">
                    🍔
                  </div>
                )}
                
                {/* Details */}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 text-sm truncate">{item.name}</p>
                  {item.notes && (
                    <p className="text-xs text-gray-400 truncate">{item.notes}</p>
                  )}
                  <p className="text-[#006633] font-bold text-sm mt-0.5">
                    {formatCurrency(item.price)}
                  </p>
                </div>
                
                {/* Quantity Controls */}
                <div className="flex items-center gap-1.5">
                  <button 
                    onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)} 
                    className="w-7 h-7 bg-gray-200 hover:bg-gray-300 rounded-full flex items-center justify-center transition-all hover:scale-110"
                  >
                    <Minus size={12} className="text-gray-600" />
                  </button>
                  <span className="w-6 text-center text-sm font-bold text-gray-800">
                    {item.quantity}
                  </span>
                  <button 
                    onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)} 
                    className="w-7 h-7 bg-[#006633] hover:bg-[#004d26] text-white rounded-full flex items-center justify-center transition-all hover:scale-110 shadow-lg shadow-[#006633]/20"
                  >
                    <Plus size={12} />
                  </button>
                  <button 
                    onClick={() => removeItem(item.menuItemId)} 
                    className="w-7 h-7 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-full flex items-center justify-center transition-all hover:scale-110 ml-1"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-[#006633]/10 bg-white">
            {/* Order Summary */}
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-semibold text-gray-700">{formatCurrency(total)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Items</span>
                <span className="font-semibold text-gray-700">{itemCount}</span>
              </div>
              <div className="flex justify-between text-base font-bold pt-2 border-t border-[#006633]/10">
                <span className="text-gray-800">Total</span>
                <span className="text-[#006633] text-lg">{formatCurrency(total)}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5">
              <button 
                onClick={onCheckout} 
                className="w-full bg-[#006633] hover:bg-[#004d26] text-white font-bold py-3 rounded-xl transition-all duration-200 shadow-lg shadow-[#006633]/20 hover:shadow-[#006633]/30 flex items-center justify-center gap-2 group text-sm sm:text-base"
              >
                <CreditCard size={18} />
                <span>Proceed to Checkout</span>
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
              
              <button 
                onClick={() => { 
                  if (confirm('Are you sure you want to clear your cart?')) {
                    clearCart(); 
                  }
                }} 
                className="w-full text-center text-sm text-gray-400 hover:text-red-500 transition-colors py-1.5"
              >
                Clear Cart
              </button>
            </div>

            {/* Green House Brand */}
            <div className="mt-3 text-center">
              <p className="text-[10px] text-gray-300 flex items-center justify-center gap-1">
                <Leaf size={10} className="text-[#006633]" />
                <span className="text-[#006633] font-medium">Green House Burger</span>
                <span className="text-gray-300">•</span>
                <span>Fresh & Sustainable</span>
              </p>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(100%); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
        .animate-slideIn {
          animation: slideIn 0.3s ease-out forwards;
        }
        .animate-fadeInUp {
          animation: fadeInUp 0.3s ease-out forwards;
          opacity: 0;
        }
        .scrollbar-thin::-webkit-scrollbar {
          width: 4px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: #006633;
          border-radius: 10px;
        }
        [style*="animation-delay"] {
          opacity: 0;
          animation: fadeInUp 0.3s ease-out forwards;
        }
      `}</style>
    </>
  );
}