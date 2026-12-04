import React from 'react';
import AdminPortal from '../admin/AdminPortal';

export const ManagerPortal = () => {
  return <AdminPortal basePath="/manager" portalRoleLabel="Manager" />;
};

export default ManagerPortal;
