// Endpoints públicos do aplicativo. Em celular físico, use o IP LAN do computador.
// EXPO_PUBLIC_API_URL é injetada no bundle web/mobile durante o build.
export const USE_MOCK = false;
export const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';
