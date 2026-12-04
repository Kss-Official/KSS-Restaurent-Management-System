import React, { useState, useMemo, useRef, useEffect } from 'react';
import MenuCategoryDropdownList, {
  getMenuCategoryOption,
  MENU_CATEGORY_OPTIONS
} from '../../../components/common/MenuCategoryOptions';
import { 
  Search, 
  ChevronDown, 
  RotateCcw, 
  X, 
  Check, 
  Plus, 
  Pencil,
  Layers, 
  CheckCircle2, 
  XCircle, 
  LayoutGrid, 
  ChevronLeft, 
  ChevronRight, 
  ChevronsUpDown,
  Soup,
  Pizza,
  Cake,
  Utensils,
  Leaf,
  Wine,
  Flame,
  Fish,
  Boxes,
  BadgePercent,
  UtensilsCrossed
} from 'lucide-react';

// Custom icons matching Image 1 precisely
const MeatMainCourseIcon = ({ size = 15, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M19 12c-1.2 3.5-4 6-7.5 6a6.5 6.5 0 0 1-6.5-6.5C5 8 7.5 5 11 5c3 0 5.5 2 6.8 5 1.2.3 2.2 1.3 2.2 2.8 0 1.2-.5 2.2-1 2.7" />
    <circle cx="10.5" cy="11.5" r="1.5" />
  </svg>
);

export const CategoriesAdmin = () => {
  // -----------------------------------------------------------
  // FILTER & SEARCH STATES
  // -----------------------------------------------------------
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  // Dropdowns open/close state: 'status' | 'type' | null
  const [openDropdown, setOpenDropdown] = useState(null);
  const filterControlsRef = useRef(null);

  useEffect(() => {
    if (!openDropdown) return;
    const handleClickOutside = (event) => {
      if (filterControlsRef.current && !filterControlsRef.current.contains(event.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [openDropdown]);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);

  // Modal State for Add / Edit Category
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    subcategoriesCount: 3,
    displayOrder: 1,
    status: 'Active',
    categoryType: 'Main Course'
  });

  // -----------------------------------------------------------
  // CATEGORIES DATA COVERING ALL MENU CATEGORIES
  // -----------------------------------------------------------
  const [categoriesList, setCategoriesList] = useState([
    {
      id: 'CAT-001',
      name: 'Main Course',
      icon: Utensils,
      subcategories: 6,
      foodItems: 42,
      displayOrder: 1,
      status: 'Active',
      createdDate: 'Oct 15, 2026',
      type: 'Main Course'
    },
    {
      id: 'CAT-002',
      name: 'Vegetarian',
      icon: Leaf,
      subcategories: 4,
      foodItems: 24,
      displayOrder: 2,
      status: 'Active',
      createdDate: 'Oct 15, 2026',
      type: 'Vegetarian'
    },
    {
      id: 'CAT-003',
      name: 'Beverages',
      icon: Wine,
      subcategories: 3,
      foodItems: 20,
      displayOrder: 3,
      status: 'Active',
      createdDate: 'Oct 16, 2026',
      type: 'Beverages'
    },
    {
      id: 'CAT-004',
      name: 'Italian',
      icon: Pizza,
      subcategories: 3,
      foodItems: 16,
      displayOrder: 4,
      status: 'Active',
      createdDate: 'Oct 16, 2026',
      type: 'Italian'
    },
    {
      id: 'CAT-005',
      name: 'American',
      icon: Flame,
      subcategories: 2,
      foodItems: 10,
      displayOrder: 5,
      status: 'Active',
      createdDate: 'Oct 17, 2026',
      type: 'American'
    },
    {
      id: 'CAT-006',
      name: 'Japanese',
      icon: Fish,
      subcategories: 2,
      foodItems: 8,
      displayOrder: 6,
      status: 'Active',
      createdDate: 'Oct 17, 2026',
      type: 'Japanese'
    },
    {
      id: 'CAT-007',
      name: 'Chinese',
      icon: Soup,
      subcategories: 3,
      foodItems: 12,
      displayOrder: 7,
      status: 'Active',
      createdDate: 'Oct 18, 2026',
      type: 'Chinese'
    },
    {
      id: 'CAT-008',
      name: 'Desserts',
      icon: Cake,
      subcategories: 4,
      foodItems: 14,
      displayOrder: 8,
      status: 'Active',
      createdDate: 'Oct 18, 2026',
      type: 'Desserts'
    },
    {
      id: 'CAT-009',
      name: 'Combo',
      icon: Boxes,
      subcategories: 3,
      foodItems: 6,
      displayOrder: 9,
      status: 'Active',
      createdDate: 'Oct 19, 2026',
      type: 'Combo'
    },
    {
      id: 'CAT-010',
      name: 'Promo',
      icon: BadgePercent,
      subcategories: 2,
      foodItems: 6,
      displayOrder: 10,
      status: 'Inactive',
      createdDate: 'Oct 19, 2026',
      type: 'Promo'
    }
  ]);

  // -----------------------------------------------------------
  // 4 TOP METRIC CARDS MATCHING IMAGE 1 EXACTLY
  // Total Categories: 12
  // Active Categories: 10
  // Inactive Categories: 2
  // Total Subcategories: 28
  // -----------------------------------------------------------
  const metricCards = [
    {
      label: 'Total Categories',
      count: '12',
      icon: Layers,
      bg: 'bg-[#FDF2F4]',
      text: 'text-[#8B1E3F]',
      border: 'border-[#F5D8DE]'
    },
    {
      label: 'Active Categories',
      count: '10',
      icon: CheckCircle2,
      bg: 'bg-[#E6F8EF]',
      text: 'text-[#16A34A]',
      border: 'border-[#BBF7D0]'
    },
    {
      label: 'Inactive Categories',
      count: '2',
      icon: XCircle,
      bg: 'bg-[#FEE2E2]',
      text: 'text-[#DC2626]',
      border: 'border-[#FECACA]'
    },
    {
      label: 'Total Subcategories',
      count: '28',
      icon: LayoutGrid,
      bg: 'bg-[#FEF3C7]',
      text: 'text-[#D97706]',
      border: 'border-[#FDE68A]'
    }
  ];

  // -----------------------------------------------------------
  // FILTERING LOGIC
  // -----------------------------------------------------------
  const filteredCategories = useMemo(() => {
    return categoriesList.filter(item => {
      // 1. Status dropdown
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;

      // 2. Category Type dropdown
      if (typeFilter !== 'All' && item.type !== typeFilter && item.name !== typeFilter) return false;

      // 3. Search input
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matchName = item.name.toLowerCase().includes(query);
        if (!matchName) return false;
      }

      return true;
    });
  }, [categoriesList, statusFilter, typeFilter, searchTerm]);

  // -----------------------------------------------------------
  // RESET ALL FILTERS
  // -----------------------------------------------------------
  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter('All');
    setTypeFilter('All');
    setOpenDropdown(null);
  };

  // -----------------------------------------------------------
  // ADD / EDIT MODAL LOGIC
  // -----------------------------------------------------------
  const handleOpenAdd = () => {
    setEditingCategory(null);
    setCategoryForm({
      name: '',
      subcategoriesCount: 3,
      displayOrder: categoriesList.length + 1,
      status: 'Active',
      categoryType: 'Main Course'
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (cat) => {
    setEditingCategory(cat);
    setCategoryForm({
      name: cat.name,
      subcategoriesCount: cat.subcategories,
      displayOrder: cat.displayOrder,
      status: cat.status,
      categoryType: cat.type || 'Main Course'
    });
    setModalOpen(true);
  };

  const handleSaveCategory = (e) => {
    e.preventDefault();
    if (!categoryForm.name.trim()) return;

    const matchedOption = getMenuCategoryOption(categoryForm.categoryType);

    if (editingCategory) {
      setCategoriesList(prev =>
        prev.map(cat =>
          cat.id === editingCategory.id
            ? {
                ...cat,
                name: categoryForm.name.trim(),
                icon: matchedOption?.icon || cat.icon || UtensilsCrossed,
                subcategories: Number(categoryForm.subcategoriesCount),
                displayOrder: Number(categoryForm.displayOrder),
                status: categoryForm.status,
                type: categoryForm.categoryType
              }
            : cat
        )
      );
    } else {
      const newCat = {
        id: `CAT-00${categoriesList.length + 1}`,
        name: categoryForm.name.trim(),
        icon: matchedOption?.icon || UtensilsCrossed,
        subcategories: Number(categoryForm.subcategoriesCount),
        foodItems: 0,
        displayOrder: Number(categoryForm.displayOrder),
        status: categoryForm.status,
        createdDate: 'Oct 19, 2026',
        type: categoryForm.categoryType
      };
      setCategoriesList(prev => [...prev, newCat]);
    }

    setModalOpen(false);
    setEditingCategory(null);
  };

  return (
    <div className="space-y-6 font-['Hanken_Grotesk'] font-hanken">
      
      {/* 
        ========================================================
        1. PAGE HEADER
        - Left: "Categories", "Manage food categories and organize your menu items effectively."
        - Right: "+ Add Category" button in deep burgundy
        ========================================================
      */}
      <div className="pt-1">
        <h1 className="text-2xl sm:text-[28px] font-bold text-[#33151C] tracking-tight leading-snug">
          Categories
        </h1>
        <p className="text-xs sm:text-sm font-medium text-[#7A6E71] mt-1">
          Manage food categories and organize your menu items effectively.
        </p>
      </div>

      {/* 
        ========================================================
        2. TOP 4 METRIC CARDS (MATCHING IMAGE 1 EXACTLY)
        - Total Categories: 12
        - Active Categories: 10
        - Inactive Categories: 2
        - Total Subcategories: 28
        ========================================================
      */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {metricCards.map((card, idx) => {
          const Icon = card.icon;

          return (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-[#EFE6DE] p-4 shadow-2xs flex items-center gap-4 transition-all"
            >
              <div className={`w-10 h-10 rounded-full ${card.bg} ${card.text} border ${card.border} flex items-center justify-center shrink-0`}>
                <Icon className="w-5 h-5 stroke-[2]" />
              </div>
              <div>
                <p className="text-xs font-normal text-[#7A6E71] leading-none">
                  {card.label}
                </p>
                <h3 className="text-2xl font-bold text-[#2D151E] mt-1.5 leading-tight tracking-tight">
                  {card.count}
                </h3>
              </div>
            </div>
          );
        })}
      </div>

      {/* 
        ========================================================
        3. UNIFIED WHITE CONTAINER (MATCHING IMAGE 1)
        - Top: Search Input full width
        - Middle: Status dropdown, Category Type dropdown, Reset button
        - Table: 6 Columns with ChevronsUpDown sort arrows
        - Bottom: Pagination
        ========================================================
      */}
      <div className="bg-white rounded-2xl border border-[#EFE6DE] shadow-2xs overflow-visible">
        
        {/* Top: Search & Filter Controls Area */}
        <div className="p-5 pb-4 space-y-3.5">
          
          {/* Row 1: Search Input + Add Category Button */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#A99B9A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by category name..."
                className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-[#EFE6DE] bg-white text-xs text-[#33151C] placeholder-[#A99B9A] focus:outline-none focus:border-[#5B1123]/50 focus:ring-1 focus:ring-[#5B1123]/20 transition-all font-medium"
              />
              {searchTerm && (
                <button 
                  type="button" 
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleOpenAdd}
              className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B1123] text-white font-semibold text-xs hover:bg-[#73162C] transition-colors shadow-xs cursor-pointer select-none whitespace-nowrap"
            >
              <Plus size={15} />
              <span>Add Category</span>
            </button>
          </div>

          {/* Row 2: Status, Category Type Dropdowns & Reset Button */}
          {/* Row 2: Status, Category Type Dropdowns & Reset Button (Flexibly filling width with zero blank space) */}
          <div ref={filterControlsRef} className="flex flex-wrap lg:flex-nowrap items-center gap-3 justify-between w-full">
            
            <div className="flex flex-wrap lg:flex-nowrap items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
              
              {/* Dropdown 1: Status */}
              <div className="relative flex-1 min-w-[150px]">
                <button
                  type="button"
                  onClick={() => setOpenDropdown(openDropdown === 'status' ? null : 'status')}
                  className={`w-full flex items-center justify-between px-4 sm:px-5 py-2.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer select-none bg-white ${
                    statusFilter !== 'All' 
                      ? 'border-[#5B1123] text-[#5B1123] bg-[#FDF2F4]' 
                      : 'border-[#F2D8DE] text-[#33151C] hover:border-[#5B1123]/30'
                  }`}
                >
                  <span className="truncate">{statusFilter === 'All' ? 'Status' : statusFilter}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#8B1E3F] shrink-0 ml-2" />
                </button>
                {openDropdown === 'status' && (
                  <div className="absolute left-0 top-full mt-1.5 w-full min-w-[160px] bg-white border border-[#EFE6DE] rounded-2xl shadow-lg z-20 py-1 text-xs text-[#33151C]">
                    {['All', 'Active', 'Inactive'].map(st => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => { setStatusFilter(st); setOpenDropdown(null); }}
                        className="w-full text-left px-4 py-2 hover:bg-[#FDF2F4] hover:text-[#5B1123] font-medium cursor-pointer"
                      >
                        {st === 'All' ? 'All Status' : st}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Dropdown 2: Category Type */}
              <div className="relative flex-1 min-w-[150px]">
                {(() => {
                  const selectedOpt = typeFilter !== 'All' ? getMenuCategoryOption(typeFilter) : null;
                  const SelectedIcon = selectedOpt?.icon;
                  return (
                    <button
                      type="button"
                      onClick={() => setOpenDropdown(openDropdown === 'type' ? null : 'type')}
                      className={`w-full flex items-center justify-between px-4 sm:px-5 py-2.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer select-none bg-white ${
                        typeFilter !== 'All' 
                          ? 'border-[#5B1123] text-[#5B1123] bg-[#FDF2F4]' 
                          : 'border-[#F2D8DE] text-[#33151C] hover:border-[#5B1123]/30'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 truncate">
                        {SelectedIcon && <SelectedIcon className="w-3.5 h-3.5 text-[#5B1123] shrink-0" />}
                        <span className="truncate">{typeFilter === 'All' ? 'Category Type' : typeFilter}</span>
                      </span>
                      <ChevronDown className="w-3.5 h-3.5 text-[#8B1E3F] shrink-0 ml-2" />
                    </button>
                  );
                })()}
                {openDropdown === 'type' && (
                  <MenuCategoryDropdownList
                    value={typeFilter}
                    allLabel="All"
                    onSelect={(tp) => { setTypeFilter(tp); setOpenDropdown(null); }}
                    alignClass="left-0"
                  />
                )}
              </div>

            </div>

            {/* Reset Button (Matching Image 1: [ 🔄 Reset ]) */}
            <button
              type="button"
              onClick={handleResetFilters}
              className="shrink-0 flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-[#F2D8DE] bg-white text-xs font-semibold text-[#5B1123] hover:bg-[#FDF2F4] transition-colors cursor-pointer shadow-2xs"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#8B1E3F]" />
              <span>Reset</span>
            </button>

          </div>

        </div>

        {/* 
          ========================================================
          TABLE AREA WITH 7 COLUMNS (INCLUDING ACTION -> EDIT)
          - CATEGORY NAME ↕ (22%)
          - SUBCATEGORIES ↕ (13%)
          - FOOD ITEMS ↕ (12%)
          - DISPLAY ORDER ↕ (13%)
          - STATUS ↕ (13%)
          - CREATED DATE ↕ (15%)
          - ACTION (12%)
          ========================================================
        */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse table-fixed min-w-[840px]">
            
            {/* Table Header Row: Soft Pink Background (#FDF2F4) & Sort Arrows (ChevronsUpDown) */}
            <thead>
              <tr className="bg-[#FDF2F4] text-[#5B1123] border-y border-[#F5D8DE] text-[11px] font-bold uppercase tracking-wider select-none">
                
                {/* 1. CATEGORY NAME */}
                <th className="w-[22%] py-3.5 px-6 whitespace-nowrap text-left">
                  <div className="flex items-center gap-1.5 cursor-pointer">
                    <span>CATEGORY NAME</span>
                    <ChevronsUpDown size={12} className="text-[#8B1E3F] shrink-0" strokeWidth={2} />
                  </div>
                </th>

                {/* 2. SUBCATEGORIES */}
                <th className="w-[13%] py-3.5 px-4 whitespace-nowrap text-left">
                  <div className="flex items-center gap-1.5 cursor-pointer">
                    <span>SUBCATEGORIES</span>
                    <ChevronsUpDown size={12} className="text-[#8B1E3F] shrink-0" strokeWidth={2} />
                  </div>
                </th>

                {/* 3. FOOD ITEMS */}
                <th className="w-[12%] py-3.5 px-4 whitespace-nowrap text-left">
                  <div className="flex items-center gap-1.5 cursor-pointer">
                    <span>FOOD ITEMS</span>
                    <ChevronsUpDown size={12} className="text-[#8B1E3F] shrink-0" strokeWidth={2} />
                  </div>
                </th>

                {/* 4. DISPLAY ORDER */}
                <th className="w-[13%] py-3.5 px-4 whitespace-nowrap text-left">
                  <div className="flex items-center gap-1.5 cursor-pointer">
                    <span>DISPLAY ORDER</span>
                    <ChevronsUpDown size={12} className="text-[#8B1E3F] shrink-0" strokeWidth={2} />
                  </div>
                </th>

                {/* 5. STATUS */}
                <th className="w-[13%] py-3.5 px-4 whitespace-nowrap text-left">
                  <div className="flex items-center gap-1.5 cursor-pointer">
                    <span>STATUS</span>
                    <ChevronsUpDown size={12} className="text-[#8B1E3F] shrink-0" strokeWidth={2} />
                  </div>
                </th>

                {/* 6. CREATED DATE */}
                <th className="w-[15%] py-3.5 px-4 whitespace-nowrap text-left">
                  <div className="flex items-center gap-1.5 cursor-pointer">
                    <span>CREATED DATE</span>
                    <ChevronsUpDown size={12} className="text-[#8B1E3F] shrink-0" strokeWidth={2} />
                  </div>
                </th>

                {/* 7. ACTION */}
                <th className="w-[12%] py-3.5 px-6 whitespace-nowrap text-center">
                  <span>ACTION</span>
                </th>

              </tr>
            </thead>

            {/* Table Body Rows */}
            <tbody className="divide-y divide-[#EFE6DE]/60 text-xs">
              {filteredCategories.length > 0 ? (
                filteredCategories.map((cat) => {
                  const Icon = cat.icon || UtensilsCrossed;

                  return (
                    <tr 
                      key={cat.id} 
                      className="hover:bg-[#FAF4F0]/60 transition-colors"
                    >
                      {/* Category Name with Square Icon Badge */}
                      <td className="py-3.5 px-6 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-[#FDF2F4] text-[#8B1E3F] border border-[#F5D8DE] flex items-center justify-center shrink-0">
                            <Icon size={15} strokeWidth={2} />
                          </div>
                          <span className="font-semibold text-xs text-[#2D151E]">
                            {cat.name}
                          </span>
                        </div>
                      </td>

                      {/* Subcategories Count */}
                      <td className="py-3.5 px-4 font-medium text-xs text-[#33151C] whitespace-nowrap text-left">
                        {cat.subcategories}
                      </td>

                      {/* Food Items Count */}
                      <td className="py-3.5 px-4 font-medium text-xs text-[#33151C] whitespace-nowrap text-left">
                        {cat.foodItems}
                      </td>

                      {/* Display Order */}
                      <td className="py-3.5 px-4 font-medium text-xs text-[#33151C] whitespace-nowrap text-left">
                        {cat.displayOrder}
                      </td>

                      {/* Status Pill Badge */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-left">
                        {cat.status === 'Active' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E8FAF0] text-[#16A34A] border border-[#BBF7D0]">
                            <Check size={11} strokeWidth={2.5} />
                            <span>Active</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEE2E2] text-[#DC2626] border border-[#FECACA]">
                            <X size={11} strokeWidth={2.5} />
                            <span>Inactive</span>
                          </span>
                        )}
                      </td>

                      {/* Created Date */}
                      <td className="py-3.5 px-4 font-normal text-xs text-[#7A6E71] whitespace-nowrap text-left">
                        {cat.createdDate}
                      </td>

                      {/* Action: Edit Button */}
                      <td className="py-3.5 px-6 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(cat)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-[#EFE6DE] bg-white text-xs font-semibold text-[#33151C] hover:bg-[#FDF2F4] hover:text-[#5B1123] transition-colors cursor-pointer shadow-2xs"
                          >
                            <Pencil size={12} className="text-[#6C5A59]" />
                            <span>Edit</span>
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-xs text-[#7A6E71]">
                    No categories found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* 
          ========================================================
          PAGINATION BAR (MATCHING IMAGE 1 EXACTLY)
          - Left: Showing 1 - 8 of 12 categories
          - Right: < [ 1 ] 2 >
          ========================================================
        */}
        <div className="px-6 py-4 border-t border-[#EFE6DE]/60 flex items-center justify-between">
          <p className="text-xs text-[#7A6E71] font-medium">
            Showing 1 - 8 of 12 categories
          </p>
          
          <div className="flex items-center gap-1.5 select-none">
            <button 
              type="button" 
              className="w-7 h-7 flex items-center justify-center rounded-lg border border-[#EFE6DE] text-gray-500 hover:bg-[#FAF4F0] transition-colors cursor-pointer"
            >
              <ChevronLeft size={14} />
            </button>
            <button 
              type="button" 
              className="w-7 h-7 flex items-center justify-center rounded-lg bg-[#5B1123] text-white font-bold text-xs shadow-2xs"
            >
              1
            </button>
            <button 
              type="button" 
              className="w-7 h-7 flex items-center justify-center rounded-lg border border-[#EFE6DE] text-gray-700 hover:bg-[#FAF4F0] font-medium text-xs transition-colors cursor-pointer"
            >
              2
            </button>
            <button 
              type="button" 
              className="w-7 h-7 flex items-center justify-center rounded-lg border border-[#EFE6DE] text-gray-500 hover:bg-[#FAF4F0] transition-colors cursor-pointer"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

      </div>

      {/* 
        ========================================================
        ADD CATEGORY MODAL
        ========================================================
      */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-[#EFE6DE] p-6 max-w-md w-full shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#EFE6DE]">
              <h3 className="font-bold text-base text-[#33151C]">
                {editingCategory ? `Edit: ${editingCategory.name}` : 'Add New Category'}
              </h3>
              <button 
                type="button"
                onClick={() => { setModalOpen(false); setEditingCategory(null); }}
                className="w-8 h-8 rounded-full bg-[#FAF4F0] text-gray-500 hover:text-black flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#6C5A59] font-medium mb-1">Category Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Appetizers"
                  value={categoryForm.name}
                  onChange={(e) => setCategoryForm({...categoryForm, name: e.target.value})}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#EFE6DE] text-[#33151C] focus:outline-none focus:border-[#5B1123]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#6C5A59] font-medium mb-1">Subcategories Count</label>
                  <input 
                    type="number" 
                    min="0"
                    value={categoryForm.subcategoriesCount}
                    onChange={(e) => setCategoryForm({...categoryForm, subcategoriesCount: e.target.value})}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EFE6DE] text-[#33151C] focus:outline-none focus:border-[#5B1123]"
                  />
                </div>
                <div>
                  <label className="block text-[#6C5A59] font-medium mb-1">Display Order</label>
                  <input 
                    type="number" 
                    min="1"
                    value={categoryForm.displayOrder}
                    onChange={(e) => setCategoryForm({...categoryForm, displayOrder: e.target.value})}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#EFE6DE] text-[#33151C] focus:outline-none focus:border-[#5B1123]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#6C5A59] font-medium mb-1">Category Type</label>
                  <select 
                    value={categoryForm.categoryType}
                    onChange={(e) => setCategoryForm({...categoryForm, categoryType: e.target.value})}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#EFE6DE] text-[#33151C] bg-white focus:outline-none focus:border-[#5B1123]"
                  >
                    {MENU_CATEGORY_OPTIONS.filter((opt) => opt.id !== 'All').map((opt) => (
                      <option key={opt.id} value={opt.id}>{opt.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[#6C5A59] font-medium mb-1">Status</label>
                  <select 
                    value={categoryForm.status}
                    onChange={(e) => setCategoryForm({...categoryForm, status: e.target.value})}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#EFE6DE] text-[#33151C] bg-white focus:outline-none focus:border-[#5B1123]"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-[#EFE6DE]">
                <button
                  type="button"
                  onClick={() => { setModalOpen(false); setEditingCategory(null); }}
                  className="px-4 py-2 rounded-xl border border-[#EFE6DE] font-semibold text-gray-700 hover:bg-[#FAF4F0] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#5B1123] text-white font-semibold hover:bg-[#73162C] cursor-pointer"
                >
                  {editingCategory ? 'Save Changes' : 'Add Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default CategoriesAdmin;
