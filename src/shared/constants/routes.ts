export const Routes = {
  HOME: '/(tabs)' as const,
  transactionDetail: (id: string) => `/transaction/${id}`,
};
