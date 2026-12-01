import { combineReducers } from 'redux';
import { configureStore } from '@reduxjs/toolkit';
import storage from 'redux-persist/lib/storage';
import { persistReducer, persistStore } from 'redux-persist';
import { checkAndUpdateSchema } from './schema';

// All Anote sites share the anote.ai origin (and so localStorage); keep this
// app's persisted state under its own key.
const persistConfig = {
    key: 'community',
    storage,
};

const rootReducer = combineReducers({
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
    reducer: persistedReducer
});

const initialSchema = {
  };

checkAndUpdateSchema(initialSchema, store, 'community:schemaHash');

export const persistor = persistStore(store);