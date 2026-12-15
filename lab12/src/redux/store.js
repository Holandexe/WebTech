import { legacy_createStore as createStore } from 'redux';
import { cartReducer, CART_STORAGE_KEY } from './reducers';

const store = createStore(cartReducer);

store.subscribe(() => {
  try {
    const state = store.getState();
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.items));
  } catch (err) {
    // ignore storage errors
  }
});

export default store;
