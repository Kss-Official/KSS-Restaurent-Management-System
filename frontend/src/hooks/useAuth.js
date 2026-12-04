import { useAppStore } from '../store/store';
import { ROLES } from '../utils/constants';

export const useAuth = () => {
  const { currentUser, login, logout, updateUserProfile } = useAppStore();

  const isAuthenticated = Boolean(currentUser);
  const isCustomer = currentUser?.role === ROLES.CUSTOMER;
  const isAdmin = currentUser?.role === ROLES.ADMIN;
  const isManager = currentUser?.role === ROLES.MANAGER;
  const isKitchen = currentUser?.role === ROLES.KITCHEN;
  const isReceptionist = currentUser?.role === ROLES.RECEPTIONIST;
  const isWaiter = currentUser?.role === ROLES.WAITER;
  const isStaff = isAuthenticated && !isCustomer;

  return {
    currentUser,
    isAuthenticated,
    isCustomer,
    isAdmin,
    isManager,
    isKitchen,
    isReceptionist,
    isWaiter,
    isStaff,
    role: currentUser?.role || null,
    login,
    logout,
    updateUserProfile
  };
};

export default useAuth;
