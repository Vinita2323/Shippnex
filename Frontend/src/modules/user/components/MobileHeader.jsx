import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Bell, ShoppingCart, ChevronDown, Search, Heart, MapPin, Mic } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useNotifications } from '../context/NotificationContext';
import { useLocationContext } from '../../../context/LocationContext';
import { applySavedAddressesAsDeliveryLocation, isDeliverableLocation, clearStoredUserLocation } from '../../../utils/userLocation';
import { addressService } from '../../../services/authService';

const MobileHeader = ({ searchPlaceholder = 'Search products...', searchQuery, onSearchChange, onSearchSubmit, onSearchFocus, onSearchBlur, isListening, onMicClick }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { unreadCount: notificationUnreadCount } = useNotifications();
  const locationContext = useLocationContext();
  const deliveryLocation = isDeliverableLocation(locationContext?.currentLocation)
    ? locationContext.currentLocation
    : null;
  const deliveryLabel = deliveryLocation?.addressLine1 || deliveryLocation?.address || deliveryLocation?.area || deliveryLocation?.city || 'Select Location';
  const deliveryType = (deliveryLocation?.addressType || deliveryLocation?.type || '').toUpperCase();

  // Come back to the current page after picking a location
  const openLocation = () => navigate('/location', { state: { from: pathname } });

  useEffect(() => {
    let cancelled = false;
    if (!localStorage.getItem('shippnex_user_token')) return undefined;
    (async () => {
      try {
        const res = await addressService.getAddresses();
        if (cancelled || !res?.success || !Array.isArray(res.addresses)) return;
        localStorage.setItem('shippnex_saved_addresses', JSON.stringify(res.addresses));
        if (res.addresses.length === 0) {
          const hasSelectedLocation = localStorage.getItem('userLocation') && localStorage.getItem('shippnex_selected_checkout_address');
          if (!hasSelectedLocation) clearStoredUserLocation();
        } else {
          applySavedAddressesAsDeliveryLocation(res.addresses);
        }
      } catch (e) {}
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="md:hidden bg-gradient-to-r from-[#ea580c] to-[#f97316] rounded-b-[20px] pb-3 mb-4 shadow-sm sticky top-0 z-30 pt-1">
      {/* Header Section */}
      <header className="flex justify-between items-center px-4 pt-1.5 pb-2.5">
        <div className="flex items-center flex-1">
          <div className="bg-white rounded-xl p-1 shadow-sm flex items-center justify-center w-11 h-11 shrink-0">
            <img src="/Logo.png" alt="ShippNex Logo" className="w-full h-full object-contain" />
          </div>
          
          <div className="flex flex-col ml-3 text-white cursor-pointer overflow-hidden" onClick={() => openLocation()}>
             <div className="text-[10px] font-semibold opacity-90 flex items-center">
                 <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="mr-1"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                 Deliver to
             </div>
             <div className="text-[13px] font-bold leading-tight truncate max-w-[140px]">
                 {deliveryLabel}
             </div>
          </div>
        </div>
        <div className="flex gap-4 items-center pr-1 shrink-0">
          <div className="relative cursor-pointer" onClick={() => navigate('/notifications')}>
            <Bell size={22} color="white" strokeWidth={1.8} />
            {notificationUnreadCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-white text-[#ea580c] text-[10px] font-bold min-w-4 h-4 px-1 rounded-full flex items-center justify-center shadow-sm border border-[#ea580c]/30">
                {notificationUnreadCount > 9 ? '9+' : notificationUnreadCount}
              </span>
            )}
          </div>
          <div className="cursor-pointer relative" onClick={() => navigate('/wishlist')}>
            <Heart size={22} color="white" strokeWidth={1.8} />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-white text-[#ea580c] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                {wishlistCount}
              </span>
            )}
          </div>
          <div className="cursor-pointer relative" onClick={() => navigate('/cart')}>
            <ShoppingCart size={22} color="white" strokeWidth={1.8} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-white text-[#ea580c] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                {cartCount}
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Address Section */}
      <div className="px-4 pb-2.5">
        <div 
          onClick={() => openLocation()}
          className="flex items-center justify-between bg-white/20 hover:bg-white/30 border border-white/30 rounded-xl px-3 py-2 text-white cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-2 overflow-hidden">
            <MapPin size={16} className="shrink-0 text-white" />
            <div className="text-[12px] flex items-center gap-1.5 truncate">
              {deliveryLocation && deliveryType ? (
                <>
                  <span className="font-extrabold uppercase tracking-wider shrink-0">
                    {deliveryType}
                  </span>
                  <span className="text-white/60 font-light mx-0.5 shrink-0">|</span>
                </>
              ) : null}
              <span className="font-medium text-[12px] truncate">
                {deliveryLabel}
              </span>
            </div>
          </div>
          <ChevronDown size={16} className="text-white/90 shrink-0 ml-1" />
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-4 pb-2.5 flex gap-2.5">
        <div className="flex-1 flex items-center bg-white rounded-[14px] px-3 py-2 shadow-sm">
          <Search size={18} className="text-slate-400 mr-2" strokeWidth={2.5} />
          <input 
            type="text" 
            placeholder={searchPlaceholder}
            value={searchQuery}
            onFocus={onSearchFocus}
            onBlur={onSearchBlur}
            onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') onSearchSubmit?.(); }}
            className="flex-1 border-none outline-none text-[14px] bg-transparent text-slate-700 placeholder:text-slate-400 font-medium"
          />
          <Mic
            size={18}
            className={`cursor-pointer ml-1 shrink-0 ${isListening ? 'text-red-500 animate-pulse' : 'text-slate-400'}`}
            strokeWidth={2}
            onClick={onMicClick}
            aria-label={isListening ? 'Listening' : 'Search by voice'}
          />
        </div>
      </div>
    </div>
  );
};

export default MobileHeader;
