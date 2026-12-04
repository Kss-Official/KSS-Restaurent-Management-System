import React, { useState } from 'react';
import { useAdminDatabase, INITIAL_ROLES_PERMISSIONS } from '../adminStore';
import {
  ShieldCheck,
  Briefcase,
  CalendarCheck,
  ChefHat,
  Utensils,
  Check,
  AlertCircle,
  Pencil,
  Plus,
  Trash2,
  X
} from 'lucide-react';

const ROLE_ICON_MAP = {
  admin: ShieldCheck,
  manager: Briefcase,
  receptionist: CalendarCheck,
  kitchen: ChefHat,
  waiter: Utensils
};

export const RolesPermissionsAdmin = () => {
  const { getRolesPermissions, saveRolesPermissions } = useAdminDatabase();
  const [rolesData, setRolesData] = useState(
    () => getRolesPermissions() || INITIAL_ROLES_PERMISSIONS
  );
  const [activeRole, setActiveRole] = useState('all');

  // Add / Edit Role Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [newPermissionText, setNewPermissionText] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [roleForm, setRoleForm] = useState({
    role: '',
    badge: '',
    summary: '',
    permissions: [],
    note: ''
  });

  const visibleRoles =
    activeRole === 'all' ? rolesData : rolesData.filter((item) => item.id === activeRole);

  const handleOpenAdd = () => {
    setEditingRole(null);
    setFormErrors({});
    setNewPermissionText('');
    setRoleForm({
      role: '',
      badge: '',
      summary: '',
      permissions: [''],
      note: ''
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingRole(item);
    setFormErrors({});
    setNewPermissionText('');
    setRoleForm({
      role: item.role || '',
      badge: item.badge || '',
      summary: item.summary || '',
      permissions: Array.isArray(item.permissions) && item.permissions.length > 0
        ? [...item.permissions]
        : [''],
      note: item.note || ''
    });
    setModalOpen(true);
  };

  const handlePermissionChange = (index, value) => {
    const next = [...roleForm.permissions];
    next[index] = value;
    setRoleForm({ ...roleForm, permissions: next });
    if (formErrors.permissions) setFormErrors({ ...formErrors, permissions: '' });
  };

  const handleRemovePermission = (index) => {
    const next = roleForm.permissions.filter((_, idx) => idx !== index);
    setRoleForm({ ...roleForm, permissions: next });
  };

  const handleAddPermission = () => {
    const trimmed = newPermissionText.trim();
    if (!trimmed) return;
    const cleanedExisting = roleForm.permissions.filter((p) => p.trim() !== '');
    setRoleForm({
      ...roleForm,
      permissions: [...cleanedExisting, trimmed]
    });
    setNewPermissionText('');
    if (formErrors.permissions) setFormErrors({ ...formErrors, permissions: '' });
  };

  const handleSaveRole = (e) => {
    e.preventDefault();
    const cleanRole = roleForm.role.trim();
    const cleanSummary = roleForm.summary.trim();
    const pendingPerm = newPermissionText.trim();
    const combinedPermissions = [
      ...roleForm.permissions.map((p) => p.trim()).filter(Boolean),
      ...(pendingPerm ? [pendingPerm] : [])
    ];

    const nextErrors = {};
    if (!cleanRole) nextErrors.role = 'Role name is required.';
    if (!cleanSummary) nextErrors.summary = 'Role permissions summary is required.';
    if (combinedPermissions.length === 0) {
      nextErrors.permissions = 'Add at least one permission.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    let updated;
    if (editingRole) {
      updated = rolesData.map((r) =>
        r.id === editingRole.id
          ? {
              ...r,
              role: cleanRole,
              badge: roleForm.badge.trim(),
              summary: cleanSummary,
              permissions: combinedPermissions,
              note: roleForm.note.trim()
            }
          : r
      );
    } else {
      const slug =
        cleanRole.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') ||
        `role-${Date.now()}`;
      const uniqueId = rolesData.some((r) => r.id === slug) ? `${slug}-${Date.now()}` : slug;
      const newRoleItem = {
        id: uniqueId,
        role: cleanRole,
        badge: roleForm.badge.trim(),
        summary: cleanSummary,
        iconKey: 'admin',
        iconBg: 'bg-[#FDF2F4] text-[#5B1123] border-[#F5D8DE]',
        permissions: combinedPermissions,
        note: roleForm.note.trim()
      };
      updated = [...rolesData, newRoleItem];
    }

    setRolesData(updated);
    if (saveRolesPermissions) saveRolesPermissions(updated);
    setModalOpen(false);
    setEditingRole(null);
    setNewPermissionText('');
  };

  return (
    <div className="space-y-6 font-['Hanken_Grotesk'] font-hanken animate-in fade-in duration-200">
      {/* Header */}
      <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold text-[#33151C] tracking-tight leading-snug">
            Roles &amp; Permissions
          </h1>
          <p className="text-xs sm:text-sm font-medium text-[#7A6E71] mt-1">
            Recommended roles overview and detailed permissions for each role.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#5B1123] text-white font-semibold text-xs hover:bg-[#73162C] transition-colors shadow-xs cursor-pointer select-none"
        >
          <Plus size={15} />
          <span>Add Role</span>
        </button>
      </div>

      {/* 1. Recommended Roles & Permissions */}
      <div className="bg-white rounded-2xl border border-[#EFE6DE] shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-[#EFE6DE]">
          <h2 className="text-base font-bold text-[#33151C]">
            1. Recommended Roles &amp; Permissions
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAF1F3] border-b border-[#F2E2E6] text-[11px] font-bold text-[#6E1D33] uppercase tracking-wider">
                <th className="py-3 px-6 whitespace-nowrap w-56">Role</th>
                <th className="py-3 px-6">Permissions</th>
                <th className="py-3 px-6 whitespace-nowrap text-right w-32">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE6DE]/70 text-xs sm:text-[13px]">
              {rolesData.map((item) => {
                const Icon = ROLE_ICON_MAP[item.iconKey] || ShieldCheck;
                const isSelected = activeRole === item.id;
                return (
                  <tr
                    key={item.id}
                    onClick={() => setActiveRole(isSelected ? 'all' : item.id)}
                    className={`transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#FDF2F4]/70' : 'hover:bg-[#FAF4F0]/60'
                    }`}
                  >
                    <td className="py-3 px-6 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${
                            item.iconBg || 'bg-[#FDF2F4] text-[#5B1123] border-[#F5D8DE]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                        <span className="font-bold text-[#2D151E]">{item.role}</span>
                      </div>
                    </td>
                    <td className="py-3 px-6 text-[#33151C] font-medium">
                      {item.summary}
                    </td>
                    <td className="py-3 px-6 whitespace-nowrap text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenEdit(item);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-[#F2D8DE] bg-white text-xs font-semibold text-[#5B1123] hover:bg-[#FDF2F4] hover:border-[#5B1123]/40 transition-colors cursor-pointer shadow-2xs"
                      >
                        <Pencil size={12} />
                        <span>Edit</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Permissions for Each Role */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[#33151C]">
            2. Permissions for Each Role
          </h2>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveRole('all')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                activeRole === 'all'
                  ? 'bg-[#5B1123] text-white border-[#5B1123]'
                  : 'bg-white text-[#33151C] border-[#EFE6DE] hover:border-[#5B1123]/40'
              }`}
            >
              All Roles
            </button>
            {rolesData.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveRole(activeRole === item.id ? 'all' : item.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  activeRole === item.id
                    ? 'bg-[#5B1123] text-white border-[#5B1123]'
                    : 'bg-white text-[#33151C] border-[#EFE6DE] hover:border-[#5B1123]/40'
                }`}
              >
                {item.role}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`grid gap-4 ${
            activeRole === 'all'
              ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'
              : 'grid-cols-1 max-w-2xl'
          }`}
        >
          {visibleRoles.map((item) => {
            const Icon = ROLE_ICON_MAP[item.iconKey] || ShieldCheck;
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-[#EFE6DE] shadow-2xs p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  {/* Role Header */}
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3.5 border-b border-[#EFE6DE]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${
                          item.iconBg || 'bg-[#FDF2F4] text-[#5B1123] border-[#F5D8DE]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <h3 className="text-base font-bold text-[#2D151E] truncate">
                          {item.role}
                        </h3>
                        {item.badge && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#5B1123] text-white shrink-0">
                            {item.badge}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenEdit(item)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[#F2D8DE] bg-white text-xs font-semibold text-[#5B1123] hover:bg-[#FDF2F4] hover:border-[#5B1123]/40 transition-colors cursor-pointer shrink-0"
                    >
                      <Pencil size={11} />
                      <span>Edit</span>
                    </button>
                  </div>

                  {/* Clean Permission List */}
                  <ul className="space-y-2">
                    {(item.permissions || []).map((perm, idx) => (
                      <li
                        key={`${perm}-${idx}`}
                        className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#33151C] font-medium"
                      >
                        <Check className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" strokeWidth={2.5} />
                        <span>{perm}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Optional Workflow Note */}
                {item.note && (
                  <div className="flex items-start gap-2 p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E] leading-relaxed">
                    <AlertCircle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                    <span>{item.note}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Add / Edit Role & Permissions Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl border border-[#EFE6DE] shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="bg-[#5B1123] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-medium text-white/80">Roles &amp; Permissions</span>
                <h3 className="text-lg font-bold tracking-tight">
                  {editingRole ? `Edit: ${editingRole.role}` : 'Add New Role'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  setEditingRole(null);
                }}
                className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSaveRole}
              noValidate
              className="p-6 space-y-4 text-xs max-h-[82vh] overflow-y-auto"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#6C5A59] uppercase tracking-wide mb-1">
                    Role Name *
                  </label>
                  <input
                    type="text"
                    value={roleForm.role}
                    onChange={(e) => {
                      setRoleForm({ ...roleForm, role: e.target.value });
                      if (formErrors.role) setFormErrors({ ...formErrors, role: '' });
                    }}
                    placeholder="e.g. Manager"
                    className={`w-full px-3.5 py-2 rounded-xl border text-[#33151C] focus:outline-none focus:border-[#5B1123] ${
                      formErrors.role ? 'border-[#DC2626]' : 'border-[#EFE6DE]'
                    }`}
                  />
                  {formErrors.role && (
                    <p className="text-[10px] text-[#DC2626] mt-1 font-medium">{formErrors.role}</p>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#6C5A59] uppercase tracking-wide mb-1">
                    Access Badge (Optional)
                  </label>
                  <input
                    type="text"
                    value={roleForm.badge}
                    onChange={(e) => setRoleForm({ ...roleForm, badge: e.target.value })}
                    placeholder="e.g. Full Access"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#EFE6DE] text-[#33151C] focus:outline-none focus:border-[#5B1123]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#6C5A59] uppercase tracking-wide mb-1">
                  Recommended Summary *
                </label>
                <input
                  type="text"
                  value={roleForm.summary}
                  onChange={(e) => {
                    setRoleForm({ ...roleForm, summary: e.target.value });
                    if (formErrors.summary) setFormErrors({ ...formErrors, summary: '' });
                  }}
                  placeholder="e.g. Manage restaurant operations, staff assignments, tables and reports"
                  className={`w-full px-3.5 py-2 rounded-xl border text-[#33151C] focus:outline-none focus:border-[#5B1123] ${
                    formErrors.summary ? 'border-[#DC2626]' : 'border-[#EFE6DE]'
                  }`}
                />
                {formErrors.summary && (
                  <p className="text-[10px] text-[#DC2626] mt-1 font-medium">{formErrors.summary}</p>
                )}
              </div>

              {/* Editable Permissions List */}
              <div>
                <label className="block text-[11px] font-bold text-[#6C5A59] uppercase tracking-wide mb-1.5">
                  Permissions *
                </label>
                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {roleForm.permissions.map((perm, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={perm}
                        onChange={(e) => handlePermissionChange(idx, e.target.value)}
                        placeholder={`Permission ${idx + 1}`}
                        className="flex-1 px-3.5 py-2 rounded-xl border border-[#EFE6DE] text-[#33151C] focus:outline-none focus:border-[#5B1123]"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemovePermission(idx)}
                        title="Remove permission"
                        className="p-2 rounded-xl border border-[#EFE6DE] text-[#7A6E71] hover:text-[#DC2626] hover:border-[#FECACA] hover:bg-[#FEE2E2]/40 transition-colors cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Quick Add Permission */}
                <div className="flex items-center gap-2 mt-2.5">
                  <input
                    type="text"
                    value={newPermissionText}
                    onChange={(e) => setNewPermissionText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddPermission();
                      }
                    }}
                    placeholder="Add new permission..."
                    className="flex-1 px-3.5 py-2 rounded-xl border border-dashed border-[#D6C5C0] bg-[#FAF4F0]/40 text-[#33151C] focus:outline-none focus:border-[#5B1123]"
                  />
                  <button
                    type="button"
                    onClick={handleAddPermission}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-[#F2D8DE] bg-[#FDF2F4] text-[#5B1123] font-semibold hover:bg-[#5B1123] hover:text-white transition-colors cursor-pointer shrink-0"
                  >
                    <Plus size={13} />
                    <span>Add</span>
                  </button>
                </div>
                {formErrors.permissions && (
                  <p className="text-[10px] text-[#DC2626] mt-1 font-medium">{formErrors.permissions}</p>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#6C5A59] uppercase tracking-wide mb-1">
                  Workflow Note (Optional)
                </label>
                <textarea
                  rows={2}
                  value={roleForm.note}
                  onChange={(e) => setRoleForm({ ...roleForm, note: e.target.value })}
                  placeholder="Optional reminder or workflow restriction..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#EFE6DE] text-[#33151C] focus:outline-none focus:border-[#5B1123] resize-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-[#EFE6DE]">
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    setEditingRole(null);
                  }}
                  className="px-4 py-2 rounded-xl border border-[#EFE6DE] font-semibold text-gray-700 hover:bg-[#FAF4F0] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#5B1123] text-white font-semibold hover:bg-[#73162C] cursor-pointer"
                >
                  {editingRole ? 'Save Changes' : 'Save Role'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RolesPermissionsAdmin;
