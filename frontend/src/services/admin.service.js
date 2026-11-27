import api from './api';

// Coffees
export const getAllCoffeesAdminApi = async () => {
  const response = await api.get('/coffees/admin/all');
  return response.data;
};

export const createCoffeeApi = async (coffeeData) => {
  const response = await api.post('/coffees', coffeeData);
  return response.data;
};

export const updateCoffeeApi = async (id, coffeeData) => {
  const response = await api.patch(`/coffees/${id}`, coffeeData);
  return response.data;
};

// Orders
export const getAllOrdersAdminApi = async () => {
  const response = await api.get('/orders/admin/all');
  return response.data;
};

export const cancelOrderAdminApi = async (id) => {
  const response = await api.patch(`/orders/${id}/cancel`);
  return response.data;
};

// Users
export const getAllUsersAdminApi = async () => {
  const response = await api.get('/users/admin/users');
  return response.data;
};

export const toggleUserStatusAdminApi = async (id, isActive) => {
  const response = await api.patch(`/users/admin/users/${id}/status`, { isActive });
  return response.data;
};

// Delivery Partners
export const getDeliveryPartnersAdminApi = async () => {
  const response = await api.get('/users/admin/delivery-partners');
  return response.data;
};

export const createDeliveryPartnerAdminApi = async (partnerData) => {
  const response = await api.post('/users/admin/delivery-partners', partnerData);
  return response.data;
};

export const updateDeliveryPartnerAdminApi = async (id, partnerData) => {
  const response = await api.patch(`/users/admin/delivery-partners/${id}`, partnerData);
  return response.data;
};

export const deleteDeliveryPartnerAdminApi = async (id) => {
  const response = await api.delete(`/users/admin/delivery-partners/${id}`);
  return response.data;
};
