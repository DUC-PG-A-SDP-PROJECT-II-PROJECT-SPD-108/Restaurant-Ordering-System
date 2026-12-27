import React, { useState, useEffect } from 'react';
import { useMenu } from '../context/MenuContext';
import { useOrders } from '../context/OrderContext';
import { useAuth } from '../context/AuthContext';
import DishFormModal from '../components/DishFormModal';
import CategoryFormModal from '../components/CategoryFormModal';
import VoucherFormModal from '../components/VoucherFormModal';
import OrderReceiptModal from '../components/OrderReceiptModal';
import ConfirmDialog from '../components/ConfirmDialog';
import KitchenDashboard from './KitchenDashboard';
import StaffFormModal from '../components/StaffFormModal';
import AdminSalesReportTab from '../features/admin/tabs/AdminSalesReportTab';
import AdminDashboardTab from '../features/admin/tabs/AdminDashboardTab';
import AdminMenuTab from '../features/admin/tabs/AdminMenuTab';
import AdminCategoriesTab from '../features/admin/tabs/AdminCategoriesTab';
import AdminFloorPlanTab from '../features/admin/tabs/AdminFloorPlanTab';
import AdminVouchersTab from '../features/admin/tabs/AdminVouchersTab';
import AdminTableQrTab from '../features/admin/tabs/AdminTableQrTab';
import AdminStaffHrTab from '../features/admin/tabs/AdminStaffHrTab';
import { parseUtcDate } from '../utils/date';
import {
  getVouchers,
  updateVoucher as apiUpdateVoucher,
  deleteVoucher as apiDeleteVoucher,
  getStaffUsers,
  createStaffUser,
  updateStaffUser,
  deleteStaffUser,
  getTables
} from '../services/supabaseClient';

const DEFAULT_RESTAURANT_TABLES = [
  { id: '01', name: 'Table 01', zone: 'Patio Terrace', capacity: 2 },
  { id: '02', name: 'Table 02', zone: 'Window View', capacity: 4 },
  { id: '03', name: 'Table 03', zone: 'Cozy Booth', capacity: 4 },
  { id: '04', name: 'Table 04', zone: 'Main Dining Hall', capacity: 6 },
  { id: '05', name: 'Table 05', zone: 'VIP Wine Lounge', capacity: 8 },
  { id: '06', name: 'Table 06', zone: 'Main Dining Hall', capacity: 4 },
  { id: '07', name: 'Table 07', zone: 'Patio Terrace', capacity: 2 },
  { id: '08', name: 'Table 08', zone: 'Chef Counter', capacity: 2 }
];

const SEED_STAFF = [
  {
    id: 'staff-1',
    name: 'Sokha Vathna',
    username: 'admin',
    password: 'admin123',
    role: 'admin',
    phone: '+855 12 888 999',
    email: 'admin@bistro.com',
    department: 'Management & Operations',
    shift: 'Full-Time Day (08:00 - 17:00)',
    hourlyRate: 12.00,
    dutyStatus: 'on_duty',
    hireDate: '2025-01-15'
  },
  {
    id: 'staff-2',
    name: 'Chanthou Rithy',
    username: 'manager',
    password: 'manager123',
    role: 'manager',
    phone: '+855 77 123 456',
    email: 'manager@bistro.com',
    department: 'Management & Operations',
    shift: 'Morning Shift (07:00 - 15:00)',
    hourlyRate: 8.50,
    dutyStatus: 'on_duty',
    hireDate: '2025-03-01'
  },
  {
    id: 'staff-3',
    name: 'Chef Phalla Kiri',
    username: 'kitchen',
    password: 'kitchen123',
    role: 'kitchen',
    phone: '+855 98 456 789',
    email: 'chef.kiri@bistro.com',
    department: 'Kitchen & Culinary',
    shift: 'Evening Shift (15:00 - 23:00)',
    hourlyRate: 7.00,
    dutyStatus: 'on_duty',
    hireDate: '2025-04-10'
  },
  {
    id: 'staff-4',
    name: 'Sophea Nita',
    username: 'staff',
    password: 'staff123',
    role: 'staff',
    phone: '+855 86 654 321',
    email: 'sophea.nita@bistro.com',
    department: 'Front of House & Service',
    shift: 'Morning Shift (07:00 - 15:00)',
    hourlyRate: 4.50,
    dutyStatus: 'on_duty',
    hireDate: '2025-06-20'
  },
  {
    id: 'staff-5',
    name: 'Chenda Borin',
    username: 'chef',
    password: 'chef123',
    role: 'kitchen',
    phone: '+855 10 999 000',
    email: 'borin.chef@bistro.com',
    department: 'Kitchen & Culinary',
    shift: 'Evening Shift (15:00 - 23:00)',
    hourlyRate: 6.50,
    dutyStatus: 'off_duty',
    hireDate: '2025-07-05'
  },
  {
    id: 'staff-6',
    name: 'David Alex',
    username: 'alex_bar',
    password: 'alex123',
    role: 'staff',
    phone: '+855 15 222 333',
    email: 'alex.bar@bistro.com',
    department: 'Bar & Beverage',
    shift: 'Evening Shift (15:00 - 23:00)',
    hourlyRate: 5.50,
    dutyStatus: 'on_duty',
    hireDate: '2025-08-12'
  }
];

export default function AdminMenu({ onShowToast, onGoToCustomerWeb, theme, toggleTheme }) {
  const {
    dishes,
    categories,
    toggleStock,
    deleteDish,
    resetMenuToDefault,
    addCategory,
    updateCategory,
    deleteCategory
  } = useMenu();
  const { orders, kdsStats, activeServiceRequests, resolveServiceRequest } = useOrders();
  const { user, logout, permissions } = useAuth();

  const [activeStation, setActiveStation] = useState(() => {
    const allowed = permissions?.allowedStations || ['dashboard', 'orders', 'menu'];
    if (user?.role === 'kitchen' && allowed.includes('orders')) return 'orders';
    if (user?.role === 'staff' && allowed.includes('floor')) return 'floor';
    return allowed[0] || 'dashboard';
  }); // 'dashboard' | 'orders' | 'menu' | 'categories' | 'floor' | 'discounts' | 'qr' | 'analytics'

  // Enforce role-based station restriction when switching users or roles
  useEffect(() => {
    if (permissions?.allowedStations && !permissions.allowedStations.includes(activeStation)) {
      const fallback =
        user?.role === 'kitchen' && permissions.allowedStations.includes('orders')
          ? 'orders'
          : user?.role === 'staff' && permissions.allowedStations.includes('floor')
          ? 'floor'
          : permissions.allowedStations[0] || 'orders';
      setActiveStation(fallback);
    }
  }, [permissions, user?.role, activeStation]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categorySearchQuery, setCategorySearchQuery] = useState('');
  const [selectedTableForQr, setSelectedTableForQr] = useState('01');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [restaurantTables, setRestaurantTables] = useState(DEFAULT_RESTAURANT_TABLES);

  // Fetch dynamic restaurant tables from backend database
  useEffect(() => {
    let isMounted = true;
    getTables()
      .then((data) => {
        if (isMounted && Array.isArray(data) && data.length > 0) {
          setRestaurantTables(
            data.map((t) => ({
              id: String(t.id).padStart(2, '0'),
              name: t.name || `Table ${t.id}`,
              zone: t.zone || 'Dining Area',
              capacity: Number(t.capacity) || 4,
              status: t.status || 'available'
            }))
          );
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  // Vouchers state (synced with Customer Hero Banner)
  const [vouchers, setVouchers] = useState(() => {
    try {
      const saved = localStorage.getItem('aura_bistro_vouchers');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return [
      { id: 1, code: 'AURAVIP15', discountPercent: 15, description: '15% Off VIP Dining Special', isActive: true, isFeatured: true },
      { id: 2, code: 'WELCOME10', discountPercent: 10, description: '10% Off First-Time Guest', isActive: true, isFeatured: false },
      { id: 3, code: 'CHEF25', discountPercent: 25, description: '25% Off Chef Masterclass Promo', isActive: true, isFeatured: false },
      { id: 4, code: 'BISTRO20', discountPercent: 20, description: '20% Weekend Celebration Discount', isActive: true, isFeatured: false }
    ];
  });

  // Automatically sync vouchers to localStorage and notify other components immediately
  useEffect(() => {
    try {
      localStorage.setItem('aura_bistro_vouchers', JSON.stringify(vouchers));
      window.dispatchEvent(new Event('aura_vouchers_updated'));
    } catch (e) {}
  }, [vouchers]);
  const [isVoucherModalOpen, setIsVoucherModalOpen] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState(null);
  const [voucherSearchQuery, setVoucherSearchQuery] = useState('');

  // Staff & HR state (persisted in localStorage and synced with Supabase users)
  const [staffList, setStaffList] = useState(() => {
    try {
      const saved = localStorage.getItem('aura_bistro_staff_roster');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {}
    return SEED_STAFF;
  });

  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [staffSearchQuery, setStaffSearchQuery] = useState('');
  const [staffRoleFilter, setStaffRoleFilter] = useState('all');
  const [staffDutyFilter, setStaffDutyFilter] = useState('all');

  useEffect(() => {
    try {
      localStorage.setItem('aura_bistro_staff_roster', JSON.stringify(staffList));
    } catch (e) {}
  }, [staffList]);

  // Load from Supabase on mount if available
  useEffect(() => {
    let isMounted = true;
    // Only roles allowed to manage staff may read the payroll roster;
    // the API answers 403 for everyone else, which would log a noisy error.
    if (!permissions?.canManageStaff) {
      return () => { isMounted = false; };
    }
    getStaffUsers().then((remoteUsers) => {
      if (isMounted && remoteUsers && remoteUsers.length > 0) {
        setStaffList((prev) => {
          const merged = [...prev];
          remoteUsers.forEach((ru) => {
            const idx = merged.findIndex((m) => m.username === ru.username);
            if (idx >= 0) {
              merged[idx] = {
                ...merged[idx],
                name: ru.name || merged[idx].name,
                role: ru.role || merged[idx].role
              };
            } else {
              merged.push({
                id: `staff-${ru.id}`,
                name: ru.name || ru.username,
                username: ru.username,
                password: ru.password || 'staff123',
                role: ru.role || 'staff',
                phone: 'N/A',
                email: `${ru.username}@bistro.com`,
                department:
                  ru.role === 'kitchen'
                    ? 'Kitchen & Culinary'
                    : ru.role === 'admin' || ru.role === 'manager'
                    ? 'Management & Operations'
                    : 'Front of House & Service',
                shift: 'Morning Shift (07:00 - 15:00)',
                hourlyRate: 5.0,
                dutyStatus: 'on_duty',
                hireDate: ru.created_at ? ru.created_at.split('T')[0] : '2025-01-01'
              });
            }
          });
          return merged;
        });
      }
    }).catch(() => {});
    return () => { isMounted = false; };
  }, [permissions?.canManageStaff]);

  const handleSaveStaff = async (staffMember) => {
    setStaffList((prev) => {
      const idx = prev.findIndex((s) => s.id === staffMember.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = staffMember;
        return updated;
      }
      return [staffMember, ...prev];
    });

    try {
      await createStaffUser({
        username: staffMember.username,
        password: staffMember.password,
        role: staffMember.role,
        name: staffMember.name
      });
    } catch (err) {}
  };

  const handleDeleteStaff = (staff) => {
    if (staff.username === 'admin') {
      openConfirmDialog({
        title: 'Action Prohibited',
        message: 'The primary System Administrator account cannot be deleted.',
        isAlert: true,
        icon: 'fa-solid fa-shield-halved',
        confirmText: 'Understood',
        confirmVariant: 'info'
      });
      return;
    }

    openConfirmDialog({
      title: 'Remove Staff Member',
      message: `Are you sure you want to remove "${staff.name}" (@${staff.username}) from the staff roster? They will no longer be able to log in.`,
      confirmText: 'Yes, Remove Staff',
      confirmVariant: 'danger',
      icon: 'fa-solid fa-user-xmark',
      onConfirm: async () => {
        setStaffList((prev) => prev.filter((s) => s.id !== staff.id));
        if (onShowToast) onShowToast(`Staff member "${staff.name}" removed.`, 'info');
        try {
          if (typeof staff.id === 'number') {
            await deleteStaffUser(staff.id);
          }
        } catch (err) {}
      }
    });
  };

  const handleToggleDuty = (staff) => {
    const nextStatus = staff.dutyStatus === 'on_duty' ? 'off_duty' : 'on_duty';
    setStaffList((prev) =>
      prev.map((s) => (s.id === staff.id ? { ...s, dutyStatus: nextStatus } : s))
    );
    if (onShowToast) {
      onShowToast(
        `${staff.name} is now ${nextStatus === 'on_duty' ? 'Clocked In (On Duty)' : 'Clocked Out (Off Duty)'}`,
        'info'
      );
    }
  };

  // Selected Order for Receipt Print
  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState(null);

  // Table QR Print mode
  const [qrPrintAll, setQrPrintAll] = useState(false);

  // Clean Custom Dialog State (Replaces native browser alerts & confirms)
  const [dialogConfig, setDialogConfig] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    confirmVariant: 'danger',
    icon: 'fa-solid fa-trash-can',
    isAlert: false,
    onConfirm: null
  });

  const openConfirmDialog = (config) => {
    setDialogConfig({
      isOpen: true,
      title: config.title || 'Are you sure?',
      message: config.message || '',
      confirmText: config.confirmText || 'Confirm',
      cancelText: config.cancelText || 'Cancel',
      confirmVariant: config.confirmVariant || 'danger',
      icon: config.icon || 'fa-solid fa-trash-can',
      isAlert: Boolean(config.isAlert),
      onConfirm: config.onConfirm || null
    });
  };

  const closeConfirmDialog = () => {
    setDialogConfig(prev => ({ ...prev, isOpen: false }));
  };

  // Print Mode Handlers for Table QR and Sales Reports
  const handlePrintQr = (printAll = false) => {
    setQrPrintAll(printAll);
    document.body.classList.add('printing-qr-mode');
    setTimeout(() => {
      window.print();
    }, 150);
  };

  const handlePrintSalesReport = () => {
    document.body.classList.add('printing-sales-mode');
    const cleanup = () => {
      document.body.classList.remove('printing-sales-mode');
    };
    window.addEventListener('afterprint', cleanup, { once: true });
    setTimeout(() => {
      window.print();
    }, 150);
  };

  useEffect(() => {
    const handleAfterPrint = () => {
      document.body.classList.remove('printing-qr-mode');
      document.body.classList.remove('printing-sales-mode');
      document.body.classList.remove('printing-receipt-mode');
    };
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, []);

  // Load live vouchers from Supabase
  useEffect(() => {
    let isMounted = true;
    async function loadVouchers() {
      try {
        const data = await getVouchers();
        if (isMounted && data && Array.isArray(data) && data.length > 0) {
          setVouchers(data);
        }
      } catch (err) {
        console.warn('Unable to load vouchers from Supabase:', err);
      }
    }
    loadVouchers();
  }, []);

  const handleOpenAddVoucherModal = () => {
    setEditingVoucher(null);
    setIsVoucherModalOpen(true);
  };

  const handleOpenEditVoucherModal = (voucher) => {
    setEditingVoucher(voucher);
    setIsVoucherModalOpen(true);
  };

  const handleToggleVoucherStatus = async (voucher) => {
    const newStatus = !voucher.isActive;
    setVouchers(prev => prev.map(v => v.id === voucher.id ? { ...v, isActive: newStatus } : v));
    try {
      await apiUpdateVoucher(voucher.id, { isActive: newStatus });
      if (onShowToast) onShowToast(`Voucher "${voucher.code}" ${newStatus ? 'activated' : 'disabled'}`, 'info');
    } catch (e) {
      console.warn('Error updating voucher status:', e);
    }
  };

  const handleDeleteVoucher = (voucher) => {
    openConfirmDialog({
      title: 'Delete Promo Voucher?',
      message: `Are you sure you want to permanently delete the promo code "${voucher.code}" (${voucher.discountPercent}% OFF)? This discount code will no longer be available for customer checkout.`,
      confirmText: 'Delete Voucher',
      cancelText: 'Keep Voucher',
      confirmVariant: 'danger',
      icon: 'fa-solid fa-tags',
      onConfirm: async () => {
        closeConfirmDialog();
        setVouchers(prev => prev.filter(v => v.id !== voucher.id));
        try {
          await apiDeleteVoucher(voucher.id);
          if (onShowToast) onShowToast(`Deleted voucher "${voucher.code}"`, 'info');
        } catch (e) {
          console.warn('Error deleting voucher:', e);
        }
      }
    });
  };

  const handleSaveVoucherSuccess = (saved) => {
    setVouchers(prev => {
      const isSetAsFeatured = Boolean(saved.isFeatured);
      const updated = prev.map(v => {
        if (v.id === saved.id || v.code === saved.code) {
          return saved;
        }
        return isSetAsFeatured ? { ...v, isFeatured: false } : v;
      });
      if (!updated.some(v => v.id === saved.id || v.code === saved.code)) {
        if (isSetAsFeatured) {
          return [saved, ...updated.map(v => ({ ...v, isFeatured: false }))];
        }
        return [saved, ...updated];
      }
      return updated;
    });
  };

  const handleSetFeaturedVoucher = (voucherId) => {
    setVouchers(prev =>
      prev.map(v => ({
        ...v,
        isFeatured: v.id === voucherId
      }))
    );
    const target = vouchers.find(v => v.id === voucherId);
    if (onShowToast && target) {
      onShowToast(`⭐ "${target.code}" is now the active Homepage Banner Offer!`, 'success');
    }
  };

  const isDishInCategory = (dish, cat) => {
    if (!dish || !cat) return false;
    if (cat.id === 'all') return true;
    const catSlug = String(cat.id || '').toLowerCase();
    const catName = String(cat.name || '').toLowerCase();
    const dishCat = String(dish.category || '').toLowerCase();
    const dishCatName = String(dish.categoryName || '').toLowerCase();

    return (
      dishCat === catSlug ||
      dishCat === catName ||
      dishCatName === catName ||
      dishCatName === catSlug ||
      (cat.dbId && dish.categoryId === cat.dbId) ||
      (cat.id && String(dish.categoryId) === String(cat.id))
    );
  };

  // Filter dishes
  const filteredDishes = dishes.filter((dish) => {
    const selectedCatObj = categories.find(c => c.id === selectedCategory);
    const matchesCat =
      selectedCategory === 'all' ||
      dish.category === selectedCategory ||
      (selectedCatObj && isDishInCategory(dish, selectedCatObj));
    const matchesSearch =
      !searchQuery ||
      dish.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dish.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const outOfStockCount = dishes.filter(d => !d.inStock).length;

  const handleOpenAddModal = () => {
    setEditingDish(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (dish) => {
    setEditingDish(dish);
    setIsModalOpen(true);
  };

  const handleDeleteDish = (dish) => {
    openConfirmDialog({
      title: 'Delete Menu Dish?',
      message: `Are you sure you want to remove "${dish.name}" from the active menu? Diners will no longer see this dish in the storefront.`,
      confirmText: 'Delete Dish',
      cancelText: 'Keep Dish',
      confirmVariant: 'danger',
      icon: 'fa-solid fa-trash-can',
      onConfirm: () => {
        closeConfirmDialog();
        deleteDish(dish.id);
        if (onShowToast) onShowToast(`Removed "${dish.name}"`, 'info');
      }
    });
  };

  const handleOpenAddCategoryModal = () => {
    setEditingCategory(null);
    setIsCategoryModalOpen(true);
  };

  const handleOpenEditCategoryModal = (cat) => {
    setEditingCategory(cat);
    setIsCategoryModalOpen(true);
  };

  const handleDeleteCategory = (cat) => {
    if (cat.id === 'all') {
      openConfirmDialog({
        title: 'System Category Protected',
        message: 'The "All Dishes" root category is part of the system foundation and cannot be deleted.',
        confirmText: 'Understood',
        confirmVariant: 'warning',
        icon: 'fa-solid fa-shield-halved',
        isAlert: true,
        onConfirm: () => closeConfirmDialog()
      });
      return;
    }
    const dishCount = dishes.filter(d => d.category === cat.id).length;
    let confirmMsg = `Are you sure you want to delete the category "${cat.name}"?`;
    if (dishCount > 0) {
      confirmMsg = `WARNING: "${cat.name}" currently contains ${dishCount} dish(es)!\nDeleting this category will orphan these dishes. Are you sure you wish to delete it?`;
    }

    openConfirmDialog({
      title: `Delete Category "${cat.name}"?`,
      message: confirmMsg,
      confirmText: 'Delete Category',
      cancelText: 'Cancel',
      confirmVariant: 'danger',
      icon: 'fa-solid fa-layer-group',
      onConfirm: () => {
        closeConfirmDialog();
        deleteCategory(cat.id);
        if (onShowToast) onShowToast(`Deleted category "${cat.name}"`, 'info');
      }
    });
  };

  const handleResetDefaultsWithConfirm = () => {
    openConfirmDialog({
      title: 'Reset Menu to Factory Presets?',
      message: 'This will reset all menu dishes, categories, and inventory counts back to sample defaults. Any custom items created will be refreshed.',
      confirmText: 'Reset to Defaults',
      cancelText: 'Cancel',
      confirmVariant: 'warning',
      icon: 'fa-solid fa-rotate-left',
      onConfirm: () => {
        closeConfirmDialog();
        resetMenuToDefault();
        if (onShowToast) onShowToast('Reset menu data to factory defaults', 'info');
      }
    });
  };

  // Filtered categories for category station
  const filteredCategories = categories.filter((cat) => {
    if (!categorySearchQuery) return true;
    const q = categorySearchQuery.toLowerCase();
    return (
      cat.name.toLowerCase().includes(q) ||
      cat.id.toLowerCase().includes(q) ||
      (cat.description && cat.description.toLowerCase().includes(q))
    );
  });

  const getTableOrder = (tableNum) => {
    const target = String(tableNum).padStart(2, '0');
    return orders.find(
      (o) =>
        (o.diningMode === 'dine-in' || o.diningMode === 'dine_in') &&
        String(o.tableNumber).padStart(2, '0') === target &&
        ['pending', 'cooking', 'preparing', 'ready'].includes(o.status)
    );
  };

  const getTableStatus = (tableNum) => {
    const activeOrder = getTableOrder(tableNum);
    if (!activeOrder) {
      const dbTable = restaurantTables.find(t => String(t.id).padStart(2, '0') === String(tableNum).padStart(2, '0'));
      if (dbTable && dbTable.status && dbTable.status !== 'available') {
        if (dbTable.status === 'reserved') return { status: 'reserved', label: 'Reserved', color: '#f59e0b' };
        if (dbTable.status === 'cleaning') return { status: 'cleaning', label: 'Cleaning', color: '#64748b' };
        if (dbTable.status === 'occupied') return { status: 'occupied', label: 'Occupied', color: 'var(--warning)' };
      }
      return { status: 'available', label: 'Available', color: 'var(--accent)' };
    }
    if (activeOrder.status === 'pending') return { status: 'pending', label: 'Order Pending', color: 'var(--warning)', order: activeOrder };
    if (activeOrder.status === 'cooking') return { status: 'cooking', label: 'Cooking in Kitchen', color: '#3b82f6', order: activeOrder };
    return { status: 'ready', label: 'Food Served', color: '#8b5cf6', order: activeOrder };
  };

  const getTableServiceCall = (tableNum) => {
    if (!activeServiceRequests) return null;
    return activeServiceRequests.find(r => r.tableNumber === String(tableNum).padStart(2, '0'));
  };

  const occupiedTablesCount = restaurantTables.filter(t => getTableStatus(t.id).status !== 'available').length;
  const dineInCount = orders.filter(o => o.diningMode === 'dine-in').length;
  const takeoutCount = orders.filter(o => o.diningMode === 'takeout').length;
  const totalOrdersCount = orders.length;

  const appOrigin = typeof window !== 'undefined' && window.location.origin
    ? window.location.origin
    : 'https://bistro.mogonxa.site';

  const stationMeta = {
    dashboard: { title: 'Executive Overview Dashboard', icon: 'fa-solid fa-chart-pie' },
    orders: { title: 'Order Receiving (Kitchen KDS)', icon: 'fa-solid fa-fire-burner' },
    menu: { title: 'Menu & Stock Management', icon: 'fa-solid fa-bowl-food' },
    categories: { title: 'Category Management', icon: 'fa-solid fa-layer-group' },
    floor: { title: 'Interactive Floor Plan & Tables', icon: 'fa-solid fa-map' },
    discounts: { title: 'Discounts & Promo Codes', icon: 'fa-solid fa-tags' },
    qr: { title: 'Table QR Placard Generator', icon: 'fa-solid fa-qrcode' },
    analytics: { title: 'Sales & Business Analytics', icon: 'fa-solid fa-chart-line' },
    staff_hr: { title: 'Staff & HR Management', icon: 'fa-solid fa-users-gear' }
  };

  return (
    <div className="admin-shell">
      {/* 1. LEFT VERTICAL SIDEBAR */}
      <aside className={`admin-sidebar ${isMobileSidebarOpen ? 'open' : ''}`}>
        {/* Brand Header */}
        <div className="admin-sidebar-brand">
          <div
            className="admin-sidebar-logo-icon"
            style={{
              background: '#ffffff',
              padding: '3px',
              borderRadius: '12px',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '42px',
              height: '42px',
              overflow: 'hidden',
              flexShrink: 0
            }}
          >
            <img
              src="./images/logo.png"
              alt="Bistro Logo"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </div>
          <div>
            <div className="admin-sidebar-brand-name">Bistro</div>
            <span className="admin-sidebar-brand-badge">ADMIN CONSOLE</span>
          </div>
        </div>

        {/* Vertical Navigation Links (Strictly filtered by RBAC Role Permissions) */}
        <ul className="admin-nav-list">
          {/* 1. DASHBOARD */}
          {permissions?.allowedStations?.includes('dashboard') && (
            <li>
              <button
                type="button"
                className={`admin-nav-btn ${activeStation === 'dashboard' ? 'active' : ''}`}
                onClick={() => {
                  setActiveStation('dashboard');
                  setIsMobileSidebarOpen(false);
                }}
              >
                <div className="admin-nav-btn-content">
                  <i className="fa-solid fa-chart-pie"></i>
                  <span>Dashboard</span>
                </div>
              </button>
            </li>
          )}

          {/* 2. ORDER RECEIVING (KDS) */}
          {permissions?.allowedStations?.includes('orders') && (
            <li>
              <button
                type="button"
                className={`admin-nav-btn ${activeStation === 'orders' ? 'active' : ''}`}
                onClick={() => {
                  setActiveStation('orders');
                  setIsMobileSidebarOpen(false);
                }}
              >
                <div className="admin-nav-btn-content">
                  <i className="fa-solid fa-fire-burner"></i>
                  <span>Order Receiving</span>
                </div>
                {kdsStats.pending > 0 && (
                  <span
                    className="admin-nav-badge"
                    style={{ background: 'var(--warning)', color: '#fff' }}
                  >
                    {kdsStats.pending}
                  </span>
                )}
              </button>
            </li>
          )}

          {/* 3. MENU & STOCK */}
          {permissions?.allowedStations?.includes('menu') && (
            <li>
              <button
                type="button"
                className={`admin-nav-btn ${activeStation === 'menu' ? 'active' : ''}`}
                onClick={() => {
                  setActiveStation('menu');
                  setIsMobileSidebarOpen(false);
                }}
              >
                <div className="admin-nav-btn-content">
                  <i className="fa-solid fa-bowl-food"></i>
                  <span>Menu &amp; Stock</span>
                </div>
                {outOfStockCount > 0 && (
                  <span
                    className="admin-nav-badge"
                    style={{ background: 'var(--danger)', color: '#fff' }}
                  >
                    {outOfStockCount} Out
                  </span>
                )}
              </button>
            </li>
          )}

          {/* 4. CATEGORIES */}
          {permissions?.allowedStations?.includes('categories') && (
            <li>
              <button
                type="button"
                className={`admin-nav-btn ${activeStation === 'categories' ? 'active' : ''}`}
                onClick={() => {
                  setActiveStation('categories');
                  setIsMobileSidebarOpen(false);
                }}
              >
                <div className="admin-nav-btn-content">
                  <i className="fa-solid fa-layer-group"></i>
                  <span>Categories</span>
                </div>
                <span
                  className="admin-nav-badge"
                  style={{
                    background: 'var(--bg-subtle)',
                    color: 'var(--text-main)',
                    border: '1px solid var(--border-color)'
                  }}
                >
                  {categories.filter(c => c.id !== 'all').length}
                </span>
              </button>
            </li>
          )}

          {/* 5. FLOOR PLAN */}
          {permissions?.allowedStations?.includes('floor') && (
            <li>
              <button
                type="button"
                className={`admin-nav-btn ${activeStation === 'floor' ? 'active' : ''}`}
                onClick={() => {
                  setActiveStation('floor');
                  setIsMobileSidebarOpen(false);
                }}
              >
                <div className="admin-nav-btn-content">
                  <i className="fa-solid fa-map"></i>
                  <span>Floor Plan</span>
                </div>
                {occupiedTablesCount > 0 && (
                  <span
                    className="admin-nav-badge"
                    style={{ background: 'var(--accent)', color: '#fff' }}
                  >
                    {occupiedTablesCount}/8
                  </span>
                )}
              </button>
            </li>
          )}

          {/* 6. DISCOUNTS & VOUCHERS */}
          {permissions?.allowedStations?.includes('discounts') && (
            <li>
              <button
                type="button"
                className={`admin-nav-btn ${activeStation === 'discounts' ? 'active' : ''}`}
                onClick={() => {
                  setActiveStation('discounts');
                  setIsMobileSidebarOpen(false);
                }}
              >
                <div className="admin-nav-btn-content">
                  <i className="fa-solid fa-tags"></i>
                  <span>Discounts &amp; Vouchers</span>
                </div>
                <span
                  className="admin-nav-badge"
                  style={{ background: 'rgba(245, 158, 11, 0.2)', color: 'var(--primary)', fontWeight: 800 }}
                >
                  {vouchers.filter(v => v.isActive).length}
                </span>
              </button>
            </li>
          )}

          {/* 7. TABLE QR PLACARDS */}
          {permissions?.allowedStations?.includes('qr') && (
            <li>
              <button
                type="button"
                className={`admin-nav-btn ${activeStation === 'qr' ? 'active' : ''}`}
                onClick={() => {
                  setActiveStation('qr');
                  setIsMobileSidebarOpen(false);
                }}
              >
                <div className="admin-nav-btn-content">
                  <i className="fa-solid fa-qrcode"></i>
                  <span>Table QR Cards</span>
                </div>
              </button>
            </li>
          )}

          {/* 8. SALES ANALYTICS */}
          {permissions?.allowedStations?.includes('analytics') && (
            <li>
              <button
                type="button"
                className={`admin-nav-btn ${activeStation === 'analytics' ? 'active' : ''}`}
                onClick={() => {
                  setActiveStation('analytics');
                  setIsMobileSidebarOpen(false);
                }}
              >
                <div className="admin-nav-btn-content">
                  <i className="fa-solid fa-chart-line"></i>
                  <span>Sales Reports</span>
                </div>
              </button>
            </li>
          )}

          {/* 9. STAFF & HR */}
          {permissions?.allowedStations?.includes('staff_hr') && (
            <li>
              <button
                type="button"
                className={`admin-nav-btn ${activeStation === 'staff_hr' ? 'active' : ''}`}
                onClick={() => {
                  setActiveStation('staff_hr');
                  setIsMobileSidebarOpen(false);
                }}
              >
                <div className="admin-nav-btn-content">
                  <i className="fa-solid fa-users-gear"></i>
                  <span>Staff &amp; HR</span>
                </div>
                <span
                  className="admin-nav-badge"
                  style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}
                >
                  {staffList.length}
                </span>
              </button>
            </li>
          )}
        </ul>

        {/* Sidebar Footer */}
        <div className="admin-sidebar-footer">
          {/* User Profile Pill */}
          <div className="admin-user-pill">
            <div
              className="admin-user-avatar"
              style={{
                background:
                  user?.role === 'admin'
                    ? 'rgba(245, 158, 11, 0.2)'
                    : user?.role === 'manager'
                    ? 'rgba(59, 130, 246, 0.2)'
                    : user?.role === 'kitchen'
                    ? 'rgba(239, 68, 68, 0.2)'
                    : 'rgba(16, 185, 129, 0.2)',
                color:
                  user?.role === 'admin'
                    ? '#f59e0b'
                    : user?.role === 'manager'
                    ? '#3b82f6'
                    : user?.role === 'kitchen'
                    ? '#ef4444'
                    : '#10b981'
              }}
            >
              <i
                className={
                  user?.role === 'admin'
                    ? 'fa-solid fa-crown'
                    : user?.role === 'manager'
                    ? 'fa-solid fa-user-tie'
                    : user?.role === 'kitchen'
                    ? 'fa-solid fa-kitchen-set'
                    : 'fa-solid fa-bell-concierge'
                }
              ></i>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.85rem', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.name || (user?.role ? user.role.toUpperCase() : 'Staff Member')}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                Role:{' '}
                <span
                  style={{
                    textTransform: 'uppercase',
                    fontWeight: 800,
                    color:
                      user?.role === 'admin'
                        ? '#f59e0b'
                        : user?.role === 'manager'
                        ? '#3b82f6'
                        : user?.role === 'kitchen'
                        ? '#ef4444'
                        : '#10b981'
                  }}
                >
                  {user?.role || 'admin'}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Switch to Customer Storefront */}
          {onGoToCustomerWeb && (
            <button
              type="button"
              className="btn btn-secondary btn-sm btn-block"
              onClick={onGoToCustomerWeb}
              title="Return to Customer Storefront URL"
              style={{ justifyContent: 'center', gap: '0.5rem' }}
            >
              <i className="fa-solid fa-arrow-up-right-from-square"></i> Customer Store
            </button>
          )}

          {/* Sign Out Button */}
          <button
            type="button"
            className="btn btn-ghost text-danger btn-sm btn-block"
            onClick={() => {
              logout();
              if (onShowToast) onShowToast('Signed out of Bistro Admin Panel', 'info');
            }}
            style={{ justifyContent: 'center', gap: '0.5rem' }}
          >
            <i className="fa-solid fa-right-from-bracket"></i> Sign Out
          </button>
        </div>
      </aside>

      {/* 2. MAIN RIGHT CONTENT AREA */}
      <div className="admin-content-shell">
        {/* Top Header Bar */}
        <header className="admin-top-bar">
          <div className="admin-top-bar-left">
            <button
              type="button"
              className="icon-button"
              style={{ display: 'inline-flex', marginRight: '0.5rem' }}
              onClick={() => setIsMobileSidebarOpen(prev => !prev)}
              aria-label="Toggle Navigation Sidebar"
            >
              <i className="fa-solid fa-bars"></i>
            </button>

            <h2 className="admin-station-title">
              <i className={stationMeta[activeStation]?.icon || 'fa-solid fa-utensils'} style={{ color: 'var(--primary)' }}></i>
              <span>{stationMeta[activeStation]?.title || 'Station Console'}</span>
            </h2>
          </div>

          <div className="admin-top-bar-right">
            {/* Quick KPI Strip in Header (Filtered by permission) */}
            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
              {permissions?.canViewFinancials && (
                <span
                  style={{
                    fontSize: '0.78rem',
                    padding: '4px 10px',
                    borderRadius: 'var(--radius-full)',
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-color)',
                    color: 'var(--text-muted)'
                  }}
                >
                  Today's Sales: <strong style={{ color: 'var(--primary)' }}>${kdsStats.totalRevenue.toFixed(2)}</strong>
                </span>
              )}

              <span
                style={{
                  fontSize: '0.78rem',
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-full)',
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-muted)'
                }}
              >
                Active Orders: <strong style={{ color: 'var(--warning)' }}>{kdsStats.totalActive}</strong>
              </span>

              {permissions?.allowedStations?.includes('floor') && (
                <span
                  style={{
                    fontSize: '0.78rem',
                    padding: '4px 10px',
                    borderRadius: 'var(--radius-full)',
                    background: 'var(--bg-subtle)',
                    border: '1px solid var(--border-color)',
                    color: 'var(--text-muted)'
                  }}
                >
                  Tables: <strong style={{ color: 'var(--accent)' }}>{occupiedTablesCount}/8 Occupied</strong>
                </span>
              )}

              {/* Live Guest Table Service Call Alert */}
              {activeServiceRequests && activeServiceRequests.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (permissions?.allowedStations?.includes('floor')) {
                      setActiveStation('floor');
                    }
                  }}
                  style={{
                    padding: '4px 11px',
                    borderRadius: 'var(--radius-full)',
                    background: 'rgba(239, 68, 68, 0.15)',
                    border: '1px solid #ef4444',
                    color: '#ef4444',
                    fontSize: '0.78rem',
                    fontWeight: 800,
                    cursor: permissions?.allowedStations?.includes('floor') ? 'pointer' : 'default',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}
                  title="Guest table assistance requested"
                >
                  <i className="fa-solid fa-bell-concierge"></i>
                  <span>{activeServiceRequests.length} Table Call{activeServiceRequests.length > 1 ? 's' : ''}</span>
                </button>
              )}
            </div>

            {/* Theme Toggle */}
            {toggleTheme && (
              <button
                type="button"
                className="icon-button"
                onClick={toggleTheme}
                title="Switch Theme"
              >
                <i className={theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon'}></i>
              </button>
            )}

            {/* Reset Defaults (Admin only) */}
            {permissions?.canResetDefaults && (
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={handleResetDefaultsWithConfirm}
                title="Reset sample menu data"
              >
                <i className="fa-solid fa-rotate-left"></i>
              </button>
            )}
          </div>
        </header>

        {/* Main Station Body */}
        <main className="admin-body-container">
          {!permissions?.allowedStations?.includes(activeStation) ? (
            <div
              style={{
                padding: '3.5rem 2rem',
                textAlign: 'center',
                background: 'var(--bg-surface)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-color)',
                maxWidth: '560px',
                margin: '3rem auto',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <div
                style={{
                  width: '68px',
                  height: '68px',
                  borderRadius: '50%',
                  background: 'rgba(239, 68, 68, 0.12)',
                  color: 'var(--danger)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.8rem',
                  marginBottom: '1.25rem'
                }}
              >
                <i className="fa-solid fa-shield-halved"></i>
              </div>
              <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.35rem', fontWeight: 800 }}>
                Access Restricted
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem', lineHeight: 1.6 }}>
                Your account role (<strong>{user?.role ? user.role.toUpperCase() : 'STAFF'}</strong>) does not have authorization to view the <strong>{stationMeta[activeStation]?.title || activeStation}</strong> station.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  const fallback = permissions?.allowedStations?.[0] || 'orders';
                  setActiveStation(fallback);
                }}
              >
                <i className="fa-solid fa-arrow-left"></i> Return to Authorized Station
              </button>
            </div>
          ) : (
            <>
          {/* =============================================================== */}
          {/* STATION 0: EXECUTIVE OVERVIEW DASHBOARD                         */}
          {/* =============================================================== */}
          {activeStation === 'dashboard' && (
            <AdminDashboardTab
              user={user}
              permissions={permissions}
              orders={orders}
              dishes={dishes}
              kdsStats={kdsStats}
              dineInCount={dineInCount}
              takeoutCount={takeoutCount}
              totalOrdersCount={totalOrdersCount}
              occupiedTablesCount={occupiedTablesCount}
              restaurantTables={restaurantTables}
              getTableStatus={getTableStatus}
              setActiveStation={setActiveStation}
              setSelectedReceiptOrder={setSelectedReceiptOrder}
              handleOpenAddModal={handleOpenAddModal}
            />
          )}

          {/* =============================================================== */}
          {/* STATION 1: ORDER RECEIVING (KDS)                                */}
          {/* =============================================================== */}
          {activeStation === 'orders' && (
            <KitchenDashboard onShowToast={onShowToast} />
          )}

          {/* =============================================================== */}
          {/* STATION 2: MENU & STOCK MANAGEMENT                              */}
          {/* =============================================================== */}
          {activeStation === 'menu' && (
            <AdminMenuTab
              permissions={permissions}
              categories={categories}
              dishes={dishes}
              filteredDishes={filteredDishes}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              setActiveStation={setActiveStation}
              handleOpenAddModal={handleOpenAddModal}
              handleOpenEditModal={handleOpenEditModal}
              handleDeleteDish={handleDeleteDish}
              toggleStock={toggleStock}
            />
          )}

          {/* =============================================================== */}
          {/* STATION: CATEGORY MANAGEMENT                                    */}
          {/* =============================================================== */}
          {activeStation === 'categories' && (
            <AdminCategoriesTab
              categories={categories}
              dishes={dishes}
              filteredCategories={filteredCategories}
              isDishInCategory={isDishInCategory}
              categorySearchQuery={categorySearchQuery}
              setCategorySearchQuery={setCategorySearchQuery}
              setSelectedCategory={setSelectedCategory}
              setActiveStation={setActiveStation}
              handleOpenAddCategoryModal={handleOpenAddCategoryModal}
              handleOpenEditCategoryModal={handleOpenEditCategoryModal}
              handleDeleteCategory={handleDeleteCategory}
            />
          )}

          {/* =============================================================== */}
          {/* STATION 3: INTERACTIVE FLOOR PLAN & TABLE MANAGEMENT             */}
          {/* =============================================================== */}
          {activeStation === 'floor' && (
            <AdminFloorPlanTab
              activeServiceRequests={activeServiceRequests}
              restaurantTables={restaurantTables}
              getTableStatus={getTableStatus}
              getTableServiceCall={getTableServiceCall}
              resolveServiceRequest={resolveServiceRequest}
              setSelectedReceiptOrder={setSelectedReceiptOrder}
              setSelectedTableForQr={setSelectedTableForQr}
              setActiveStation={setActiveStation}
              onShowToast={onShowToast}
            />
          )}

          {/* =============================================================== */}
          {/* STATION 4: DISCOUNTS & PROMOTIONAL VOUCHERS                     */}
          {/* =============================================================== */}
          {activeStation === 'discounts' && (
            <AdminVouchersTab
              vouchers={vouchers}
              orders={orders}
              voucherSearchQuery={voucherSearchQuery}
              setVoucherSearchQuery={setVoucherSearchQuery}
              handleOpenAddVoucherModal={handleOpenAddVoucherModal}
              handleToggleVoucherStatus={handleToggleVoucherStatus}
              handleSetFeaturedVoucher={handleSetFeaturedVoucher}
              handleOpenEditVoucherModal={handleOpenEditVoucherModal}
              handleDeleteVoucher={handleDeleteVoucher}
              onShowToast={onShowToast}
            />
          )}

          {/* =============================================================== */}
          {/* STATION 5: TABLE QR PLACARD GENERATOR                           */}
          {/* =============================================================== */}
          {activeStation === 'qr' && (
            <AdminTableQrTab
              restaurantTables={restaurantTables}
              selectedTableForQr={selectedTableForQr}
              setSelectedTableForQr={setSelectedTableForQr}
              qrPrintAll={qrPrintAll}
              appOrigin={appOrigin}
              handlePrintQr={handlePrintQr}
            />
          )}

          {/* =============================================================== */}
          {/* STATION 6: SALES & BUSINESS ANALYTICS                           */}
          {/* =============================================================== */}
          {activeStation === 'analytics' && (
            <AdminSalesReportTab
              orders={orders}
              dishes={dishes}
              onPrintSalesReport={handlePrintSalesReport}
              onSelectReceiptOrder={setSelectedReceiptOrder}
              onShowToast={onShowToast}
            />
          )}

          {/* =============================================================== */}
          {/* 9. STAFF & HR WORKSTATION */}
          {/* =============================================================== */}
          {activeStation === 'staff_hr' && (
            <AdminStaffHrTab
              permissions={permissions}
              staffList={staffList}
              user={user}
              staffSearchQuery={staffSearchQuery}
              setStaffSearchQuery={setStaffSearchQuery}
              staffRoleFilter={staffRoleFilter}
              setStaffRoleFilter={setStaffRoleFilter}
              staffDutyFilter={staffDutyFilter}
              setStaffDutyFilter={setStaffDutyFilter}
              setEditingStaff={setEditingStaff}
              setIsStaffModalOpen={setIsStaffModalOpen}
              handleToggleDuty={handleToggleDuty}
              handleDeleteStaff={handleDeleteStaff}
            />
          )}
            </>
          )}
        </main>
      </div>

      {/* Dish Add/Edit Modal (Permission protected) */}
      <DishFormModal
        isOpen={isModalOpen && Boolean(permissions?.canEditMenu)}
        onClose={() => setIsModalOpen(false)}
        editingDish={editingDish}
        onShowToast={onShowToast}
      />

      {/* Category Add/Edit Modal (Permission protected) */}
      <CategoryFormModal
        isOpen={isCategoryModalOpen && Boolean(permissions?.canEditCategories)}
        onClose={() => setIsCategoryModalOpen(false)}
        editingCategory={editingCategory}
        onShowToast={onShowToast}
      />

      {/* Voucher Add/Edit Modal (Permission protected) */}
      <VoucherFormModal
        isOpen={isVoucherModalOpen && Boolean(permissions?.canEditDiscounts)}
        onClose={() => setIsVoucherModalOpen(false)}
        editingVoucher={editingVoucher}
        onSaveSuccess={handleSaveVoucherSuccess}
        onShowToast={onShowToast}
      />

      {/* Order Receipt Modal for Printing Receipts in Admin */}
      <OrderReceiptModal
        order={selectedReceiptOrder}
        isOpen={Boolean(selectedReceiptOrder)}
        onClose={() => setSelectedReceiptOrder(null)}
        isAdminView={true}
      />

      {/* Staff & HR Add/Edit Modal (Permission protected) */}
      <StaffFormModal
        isOpen={isStaffModalOpen && Boolean(permissions?.canManageStaff)}
        onClose={() => {
          setIsStaffModalOpen(false);
          setEditingStaff(null);
        }}
        editingStaff={editingStaff}
        onSave={handleSaveStaff}
        onShowToast={onShowToast}
      />

      {/* Clean Custom Confirmation & Alert Dialog (Replaces native browser alert/confirm) */}
      <ConfirmDialog
        isOpen={dialogConfig.isOpen}
        title={dialogConfig.title}
        message={dialogConfig.message}
        confirmText={dialogConfig.confirmText}
        cancelText={dialogConfig.cancelText}
        confirmVariant={dialogConfig.confirmVariant}
        icon={dialogConfig.icon}
        isAlert={dialogConfig.isAlert}
        onConfirm={dialogConfig.onConfirm}
        onCancel={closeConfirmDialog}
      />
    </div>
  );
}
