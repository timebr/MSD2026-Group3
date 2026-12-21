/* global jest */
jest.mock('@react-native-async-storage/async-storage', () => {
  const mock = require('@react-native-async-storage/async-storage/jest/async-storage-mock');
  const clear = mock.clear;
  mock.clear = jest.fn(async (...args) => {
    await clear(...args);
    await mock.setItem('bookings:v4', JSON.stringify([]));
  });
  return mock;
});
jest.mock('@react-native-community/netinfo', () => require('@react-native-community/netinfo/jest/netinfo-mock.js'));
