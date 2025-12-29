import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { persistReducer, persistStore } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import categoryReducer from './slices/categorySlice';
import levelReducer from './slices/levelSlice';
import pointReducer from './slices/pointSlice';
import resumeReducer from './slices/resumeSlice';
import templateReducer from './slices/templateSlice';
import userInfoReducer from './slices/userInfoSlice';
import userReducer from './slices/userSlice';

const rootReducer = combineReducers({
  userInfo: userInfoReducer,
  user: userReducer,
  category: categoryReducer,
  level: levelReducer,
  point: pointReducer,
  template: templateReducer,
  resume: resumeReducer,
});

const persistConfig = {
  key: 'root',
  storage,
  version: 1,
  whitelist: ['userInfo'],
  migrate: (state) => Promise.resolve(state || {}),
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export const persistor = persistStore(store);
