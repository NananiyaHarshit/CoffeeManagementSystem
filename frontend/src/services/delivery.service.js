import api from './api';

export const getAvailableOrdersDeliveryApi = async () => {
  const response = await api.get('/orders/delivery/available');
  return response.data;
};

export const takeOrderDeliveryApi = async (id) => {
  const response = await api.patch(`/orders/${id}/take`);
  return response.data;
};

export const getMyDeliveriesApi = async () => {
  const response = await api.get('/orders/delivery/my-deliveries');
  return response.data;
};

export const updateDeliveryStatusApi = async (id, status) => {
  const response = await api.patch(`/orders/${id}/delivery-status`, { status });
  return response.data;
};
