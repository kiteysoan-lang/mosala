export interface DeviceCoordinates {
  latitude: number;
  longitude: number;
}

export function approximateCoordinates(coordinates: DeviceCoordinates): DeviceCoordinates {
  return {
    latitude: Number(coordinates.latitude.toFixed(2)),
    longitude: Number(coordinates.longitude.toFixed(2)),
  };
}

export function locateDevice(): Promise<DeviceCoordinates> {
  if (!navigator.geolocation) {
    return Promise.reject(new Error('La géolocalisation n’est pas disponible sur cet appareil.'));
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude }),
      (error) => {
        const message = error.code === error.PERMISSION_DENIED
          ? 'Autorisez la géolocalisation dans votre navigateur pour utiliser cette option.'
          : error.code === error.POSITION_UNAVAILABLE
            ? 'La position de cet appareil est indisponible.'
            : 'La demande de localisation a expiré. Réessayez.';
        reject(new Error(message));
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 60000 },
    );
  });
}
