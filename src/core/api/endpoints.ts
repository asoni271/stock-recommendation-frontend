export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
  },
  STOCKS: {
    LIST: '/stocks',
    SEARCH: '/stocks/search',
    BY_ID: (id: string) => `/stocks/${encodeURIComponent(id)}`,
    DETAILS: (id: string) => `/stocks/${encodeURIComponent(id)}/details`,
    BY_EXCHANGE: (exchangeCode: string) =>
      `/stocks/exchange/${encodeURIComponent(exchangeCode)}`,
    BY_SECTOR: (sectorId: string) =>
      `/stocks/sector/${encodeURIComponent(sectorId)}`,
  },
  WATCHLISTS: {
    LIST: '/watchlists',
    CREATE: '/watchlists',
    DETAILS: (id: string) => `/watchlists/${encodeURIComponent(id)}`,
    ADD_STOCK: (watchlistId: string, stockId: string) =>
      `/watchlists/${encodeURIComponent(watchlistId)}/stocks/${encodeURIComponent(stockId)}`,
    REMOVE_STOCK: (watchlistId: string, stockId: string) =>
      `/watchlists/${encodeURIComponent(watchlistId)}/stocks/${encodeURIComponent(stockId)}`,
  },
  ACTIVITIES: {
    RECORD: '/activities',
  },
  RECOMMENDATIONS: {
    LIST: '/recommendations',
  },
  CHAT: {
    SEND: '/chat',
    CONVERSATION: (conversationId: string) =>
      `/chat/conversations/${encodeURIComponent(conversationId)}`,
  },
} as const;
