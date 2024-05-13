import AsyncStorage from '@react-native-async-storage/async-storage';
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { persistReducer, persistStore } from 'redux-persist';
import authReducer, {
  AuthSlice,
  ContextSlice,
  PaymentSlice,
  SpeechSlice,
  VoiceSlice,
  contextReducer,
} from './slices';

const rootPersistConfig = {
  key: 'root',
  storage: AsyncStorage,
  blacklist: [AuthSlice.name],
  whiteList: [ContextSlice.name],
};

const authPersistConfig = {
  key: 'auth',
  storage: AsyncStorage,
  whitelist: ['user', 'userDetails'],
};

const rootReducer = combineReducers({
  [AuthSlice.name]: persistReducer(authPersistConfig, authReducer),
  [ContextSlice.name]: contextReducer,
  [SpeechSlice.reducerPath]: SpeechSlice.reducer,
  [VoiceSlice.reducerPath]: VoiceSlice.reducer,
  [PaymentSlice.reducerPath]: PaymentSlice.reducer,
});

const persistedReducer = persistReducer(rootPersistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({ serializableCheck: false }).concat([
      SpeechSlice.middleware,
      VoiceSlice.middleware,
      PaymentSlice.middleware,
    ]),
  devTools: true,
});

export const persistedStore = persistStore(store);

// Infer the `RootState` and `AppDispatch` types from the store itself
export type AppState = ReturnType<typeof store.getState>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;
