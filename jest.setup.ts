// -------- AI created partially, Can be improved!!! --------

import mockAsyncStorage from '@react-native-async-storage/async-storage/jest/async-storage-mock';
jest.mock('@react-native-async-storage/async-storage/', () => mockAsyncStorage);

// A mock function for the database transaction
const mockExecuteSql = jest.fn((sql, params, resolve, reject) => {
  // We mock a successful result for any query (SELECT, INSERT, etc.)
  // The 'rows' object structure is crucial to avoid later errors in Drizzle/SQLite logic.
  const mockResult = {
    rowsAffected: 0,
    insertId: 0,
    rows: {_array: []},
  };
  resolve(mockResult);
});

// A mock function for the transaction method
const mockTransaction = jest.fn((callback, error, success) => {
  // Create a mock transaction object that has the executeSql method
  const transaction = {
    executeSql: mockExecuteSql,
  };

  // Immediately call the callback function to simulate an asynchronous transaction starting
  callback(transaction);

  // Immediately call the success callback to simulate the transaction committing
  if (success) {
    success();
  }
});

// The mock database object
const mockDatabase = {
  transaction: mockTransaction,
  // Drizzle might call these, so define them just in case
  readTransaction: mockTransaction,
  close: jest.fn().mockResolvedValue(undefined),
};

// The primary function used in your setup
export const openDatabase = jest.fn((name) => {
  // You can log the database name being opened for debugging
  console.log(`Mocking database connection for: ${name}`);
  return mockDatabase;
});

// Export the entire SQLite namespace to match `import * as SQLite from 'expo-sqlite'`
export const SQLite = {
  openDatabase,
};

// If your import is `import { openDatabase } from 'expo-sqlite';`
// This line ensures that export works correctly too.
export * from './jest.setup';
