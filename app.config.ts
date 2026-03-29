const config = {
  name: 'BloodLink Donor',
  slug: 'bloodlink-donor',
  version: '0.1.0',
  scheme: 'bloodlink',
  primaryColor: '#e83b55',
  assetBundlePatterns: ['**/*'],
  splash: {
    backgroundColor: '#e83b55',
  },
  ios: {
    supportsTabletMode: true,
    bundleIdentifier: 'com.bloodlink.donor',
  },
  android: {
    usesCleartextTraffic: true,
    package: 'com.bloodlink.donor',
  },
  plugins: [
    [
      'expo-location',
      {
        locationAlwaysAndWhenInUsePermissions: 'Allow BloodLink to access your location.',
        locationWhenInUsePermissions: 'Allow BloodLink to access your location.',
      },
    ],
    [
      'expo-notifications',
      {
        color: '#e83b55',
      },
    ],
  ],
  owner: 'bloodlink',
} as const;

export default config;
