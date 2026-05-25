import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
// import tourReducer   from './slices/tourSlice'
// import bookingReducer from './slices/bookingSlice'
// import notifReducer  from './slices/notifSlice'

const store = configureStore({
  reducer: {
    auth:    authReducer,
    // tour:    tourReducer,
    // booking: bookingReducer,
    // notif:   notifReducer,
  },
})

export default store