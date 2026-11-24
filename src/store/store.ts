import { configureStore } from "@reduxjs/toolkit";
import { syncMiddleware } from "../api/sync";
// Shop Reducers
import shopReducer from "../modules/shop/shopSlice";
import storeReducer from "../modules/stores/storeSlice";
import categoryReducer from "../modules/shop/categories/categorySlice";
import subCategoriesReducer from "../modules/shop/subCategories/subCategoriesSlice";
import brandReducer from "../modules/shop/brands/brandsSlice";
import uomReducer from "../modules/shop/uom/uomSlice";
import tagReducer from "../modules/shop/tags/tagsSlice";
import storeTagReducer from "../modules/shop/storeTags/storeTagsSlice";
//Order Module Reducers
import orderReducer from "../modules/orders/orderSlice";

// Banners Module Reducers
import bannerReducer from "../modules/banners/homeBanners/homeBannersSlice";
import categoryBannerReducer from "../modules/banners/categoryBanners/categoryBannersSlice";
import locationBannerReducer from "../modules/banners/locationBanners/locationBannersSlice";

import locationReducer from "../modules/locations/locationsSlice";

import productsReducer from "../modules/masterStore/productsSlice";
import comboReducer from "../modules/masterStore/comboSlice";
import monsterStoreReducer from "../modules/mosterStores/monsterStoreSlice";
import masterProductsReducer from "../modules/mosterStores/masterProducts/masterProductsSlice";

// Store Module Reducers
import storeListReducer from "../modules/stores/storeList/storeListSlice";
import storeWalletReducer from "../modules/stores/storeWallet/storeWalletSlice";
import storeAnalyticsReducer from "../modules/stores/storeAnalytics/storeAnalyticsSlice";
import storePayoutsReducer from "../modules/stores/storePayouts/storePayoutsSlice";
import storePaymentDetailsReducer from "../modules/payments/storePayments/storePaymentDetailsSlice";

// Coupons Module Reducers
import appCouponReducer from "../modules/coupons/appCoupons/appCouponsSlice";
import storeCouponReducer from "../modules/coupons/storeCoupons/storeCouponsSlice";
import locationCouponReducer from "../modules/coupons/locationCoupons/locationCouponsSlice";

// Payments Module Reducers
import paymentsReducer from "../modules/payments/payments/paymentsSlice";
import storePaymentsReducer from "../modules/payments/storePayments/storePaymentsSlice";
import franchisePaymentsReducer from "../modules/payments/franchise/franchisePaymentsSlice";
import deliveryBoysReducer from "../modules/payments/deliveryBoys/deliveryBoysSlice";

//Users Module Reducers
import customersReducer from "../modules/users/customers/customersSlice";
import franchiseOwnersReducer from "../modules/users/franchiseOwners/franchiseOwnersSlice";
import storeAdminsReducer from "../modules/users/storeAdmins/storeAdminsSlice";
import deliveryBoysUsersReducer from "../modules/users/deliveryBoys/deliveryBoysSlice";
import teamReducer from "../modules/users/team/teamSlice";

// Settlements Modules Reducer
import storeSettlementsReducer from "../modules/settlements/storeSettlements/storeSettlementsSlice";
import dbSettlementsReducer from "../modules/settlements/dbSettlements/dbSettlementsSlice";
import foSettlementsReducer from "../modules/settlements/foSettlements/foSettlementsSlice";
import storeSettlementDetailsReducer from "../modules/settlements/storeSettlementDetails/storeSettlementDetailsSlice";

// Franchise Modules Reducer
import franchiseReducer from "../modules/franchise/franchiseList/franchiseSlice";
import franchiseLocationsReducer from "../modules/franchise/franchiseLocations/franchiseLocationsSlice";
// import franchiseLocationReducer from "../modules/franchise/franchiseLocation/franchiseLocationSlice";

//Product Modules Reducer
import productCategoryReduces from "../modules/products/categorySlice";
import productReduces from "../modules/products/productSlice";
import productSubCategoryReduces from "../modules/products/subCategorySlice";

//Diet Modules Reducer
import nutritionistsReducer from "../modules/diet/nutritionists/nutritionistSlice";

//Fietness Modules Reducer
import fitPassReducer from "../modules/fitness/fitpass/fitpassSlice";
import classesReducer from "../modules/fitness/classManagement/classesSlice";
import centresReducer from "../modules/fitness/centres/centresSlice";
import rewardsReducer from "../modules/fitness/rewards/rewardsSlice";
import membersReducer from "../modules/fitness/members/membersSlice";
import bookingReducer from "../modules/fitness/bookings/classBookingsSlice";
import fitpassOrdersReducer from "../modules/fitness/fitpassOrders/fitpassOrdersSlice";
import masterConfigReducer from "../modules/fitness/masterConfig/masterConfigSlice";
import centerBookingsReducer from "../modules/fitness/centerBookings/bookingsSlice";
import centerPaymentsReducer from "../modules/fitness/centerPayments/centerPaymentsSlice";
import centerSettlementsReducer from "../modules/fitness/centerSettlements/settlementsSlice";
import fitnessCategoriesReducer from "../modules/fitness/fitnessCategory/fitnessCategorySlice";
import fitnessSubcategoryReducer from "../modules/fitness/fitnessSubcategory/fitnessSubcategorySlice";
import fitnessMasterReducer from "../modules/fitness/fitnessMaster/fitnessMasterSlice";
import rewardsMembersReducer from "../modules/fitness/rewards/rewardsMembersSlice";

import uiReducer from "./slices/uiSlice";
import authReducer from "./slices/authSlice";
import dataReducer from "./slices/dataSlice";
import CenterSettlementsPage from "@/modules/fitness/centerSettlements/pages/CenterSettlementsPage";

export const store = configureStore({
  reducer: {
    shop: shopReducer,
    categories: categoryReducer,
    subCategories: subCategoriesReducer,
    brands: brandReducer,
    uom: uomReducer,
    tags: tagReducer,
    storeTags: storeTagReducer,

    orders: orderReducer,

    products: productReduces,
    productCategory: productCategoryReduces,
    productSubCategories: productSubCategoryReduces,

    homeBanners: bannerReducer,
    categoryBanners: categoryBannerReducer,
    locationBanners: locationBannerReducer,

    locations: locationReducer,

    masterProducts: productsReducer,
    masterCombos: comboReducer,
    monsterStores: monsterStoreReducer,
    // masterProducts: masterProductsReducer,

    stores: storeReducer,
    storeList: storeListReducer,
    storeWallet: storeWalletReducer,
    storeAnalytics: storeAnalyticsReducer,
    storePayouts: storePayoutsReducer,
    storePaymentDetails: storePaymentDetailsReducer,

    appCoupons: appCouponReducer,
    storeCoupons: storeCouponReducer,
    locationCoupons: locationCouponReducer,

    payments: paymentsReducer,
    storePayments: storePaymentsReducer,
    franchisePayments: franchisePaymentsReducer,
    deliveryBoysPayments: deliveryBoysReducer,

    customers: customersReducer,
    franchiseOwners: franchiseOwnersReducer,
    storeAdmins: storeAdminsReducer,
    deliveryBoys: deliveryBoysUsersReducer,
    team: teamReducer,

    storeSettlements: storeSettlementsReducer,
    dbSettlements: dbSettlementsReducer,
    foSettlements: foSettlementsReducer,
    storeSettlementDetails: storeSettlementDetailsReducer,

    franchises: franchiseReducer,
    franchiseLocations: franchiseLocationsReducer,
    // franchiseLocations: franchiseLocationReducer,

    nutritionists: nutritionistsReducer,

    fitpass: fitPassReducer,
    classes: classesReducer,
    centres: centresReducer,
    rewards: rewardsReducer,
    rewardsMembers: rewardsMembersReducer,
    members: membersReducer,
    fitpassOrders: fitpassOrdersReducer,
    classBookings: bookingReducer,
    masterConfig: masterConfigReducer,
    centerBookings: centerBookingsReducer,
    centerPayments: centerPaymentsReducer,
    centerSettlements: centerSettlementsReducer,
    fitnessCategories: fitnessCategoriesReducer,
    fitnessSubcategories: fitnessSubcategoryReducer,
    fitnessMasters: fitnessMasterReducer,

    ui: uiReducer,
    auth: authReducer,
    data: dataReducer,
  },
  // Thunk arguments may carry File objects (image uploads), which are not serializable.
  middleware: (getDefault) => getDefault({ serializableCheck: false }).prepend(syncMiddleware.middleware),
  devTools: true,
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
