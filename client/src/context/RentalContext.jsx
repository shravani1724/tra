import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';

const RentalContext = createContext(null);

export const WHATSAPP_NUMBER = '919820012345'; // Thane Boutique Concierge WhatsApp

export function buildWhatsAppUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Number(amount || 0));
}

export function getRentalDays(startDate, endDate) {
  if (!startDate || !endDate) return 3;
  const s = new Date(`${startDate}T00:00:00Z`);
  const e = new Date(`${endDate}T00:00:00Z`);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e < s) return 3;
  return Math.floor((e - s) / (1000 * 60 * 60 * 24)) + 1;
}

export function computeRentForProduct(product, rentalDays, quantity = 1) {
  const extraDays = Math.max(0, rentalDays - 3);
  return (Number(product.rental_price) + extraDays * Number(product.extra_day_price || 0)) * quantity;
}

function getDefaultDates() {
  const start = new Date();
  start.setDate(start.getDate() + 3);
  const end = new Date(start);
  end.setDate(start.getDate() + 2); // 3-day default window
  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10)
  };
}

export function RentalProvider({ children }) {
  const defaults = useMemo(() => getDefaultDates(), []);
  const [startDate, setStartDate] = useState(() => localStorage.getItem('tra_start_date') || defaults.startDate);
  const [endDate, setEndDate] = useState(() => localStorage.getItem('tra_end_date') || defaults.endDate);
  const [bag, setBag] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('tra_rental_bag') || '[]');
    } catch {
      return [];
    }
  });
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isDateModalOpen, setIsDateModalOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    localStorage.setItem('tra_start_date', startDate);
  }, [startDate]);

  useEffect(() => {
    localStorage.setItem('tra_end_date', endDate);
  }, [endDate]);

  useEffect(() => {
    localStorage.setItem('tra_rental_bag', JSON.stringify(bag));
  }, [bag]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3600);
  };

  const rentalDays = useMemo(() => getRentalDays(startDate, endDate), [startDate, endDate]);

  const setRentalDates = (newStart, newEnd) => {
    setStartDate(newStart);
    setEndDate(newEnd);
  };

  // Strict Inventory Check before adding to Rental Bag
  const addToBag = async (product, size, quantity = 1) => {
    if (!product?.id) return false;
    try {
      const fresh = await api.getProduct(product.id, { startDate, endDate });
      const liveProduct = fresh.product;
      if (!liveProduct.in_stock || liveProduct.available_qty <= 0) {
        showToast(`Sorry, "${liveProduct.name}" is out of stock for ${startDate} to ${endDate}.`, 'error');
        return false;
      }

      const existingQtyForProduct = bag
        .filter((i) => i.product_id === liveProduct.id)
        .reduce((acc, i) => acc + i.quantity, 0);

      if (existingQtyForProduct + quantity > liveProduct.available_qty) {
        showToast(
          `Only ${liveProduct.available_qty} piece(s) of "${liveProduct.name}" available in our Thane inventory for these dates.`,
          'error'
        );
        return false;
      }

      const chosenSize = size || liveProduct.sizes?.[0] || 'Free Size';
      setBag((prev) => {
        const idx = prev.findIndex((i) => i.product_id === liveProduct.id && i.size === chosenSize);
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            quantity: updated[idx].quantity + quantity,
            product: liveProduct
          };
          return updated;
        }
        return [
          ...prev,
          {
            product_id: liveProduct.id,
            size: chosenSize,
            quantity,
            product: liveProduct
          }
        ];
      });

      showToast(`Added "${liveProduct.name}" (${chosenSize}) to your Rental Bag.`);
      setIsBagOpen(true);
      return true;
    } catch (err) {
      showToast(err.message || 'Could not verify inventory.', 'error');
      return false;
    }
  };

  const removeFromBag = (productId, size) => {
    setBag((prev) => prev.filter((item) => !(item.product_id === productId && item.size === size)));
  };

  const clearBag = () => setBag([]);

  const totals = useMemo(() => {
    let subtotalRent = 0;
    let totalDeposit = 0;
    let totalRetail = 0;
    for (const item of bag) {
      subtotalRent += computeRentForProduct(item.product, rentalDays, item.quantity);
      totalDeposit += Number(item.product.security_deposit || 0) * item.quantity;
      totalRetail += Number(item.product.retail_price || 0) * item.quantity;
    }
    return {
      subtotalRent,
      totalDeposit,
      totalPayable: subtotalRent + totalDeposit,
      totalSavings: Math.max(0, totalRetail - subtotalRent),
      itemCount: bag.reduce((sum, i) => sum + i.quantity, 0)
    };
  }, [bag, rentalDays]);

  return (
    <RentalContext.Provider
      value={{
        startDate,
        endDate,
        rentalDays,
        setRentalDates,
        bag,
        addToBag,
        removeFromBag,
        clearBag,
        totals,
        isBagOpen,
        setIsBagOpen,
        isDateModalOpen,
        setIsDateModalOpen,
        toast,
        showToast
      }}
    >
      {children}
    </RentalContext.Provider>
  );
}

export function useRental() {
  return useContext(RentalContext);
}
