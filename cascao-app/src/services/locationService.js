import * as Location from 'expo-location';

// Funciona em Android e no navegador (o navegador pede permissão de localização).
export const locationService = {
  async requestPermission() {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === 'granted';
  },

  async getCurrentLocation() {
    const hasPermission = await this.requestPermission();
    if (!hasPermission) throw new Error('Permissão de localização negada');
    const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    return { latitude: position.coords.latitude, longitude: position.coords.longitude };
  },

  watchPosition(onUpdate) {
    return Location.watchPositionAsync(
      { accuracy: Location.Accuracy.High, timeInterval: 5000, distanceInterval: 10 },
      (position) =>
        onUpdate({ latitude: position.coords.latitude, longitude: position.coords.longitude })
    );
  },
};
