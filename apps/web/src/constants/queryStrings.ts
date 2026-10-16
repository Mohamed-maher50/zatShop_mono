export const HOME_MOST_SOLD_PRODUCT_QUERY = `?limit=8&fields=price,stock,sold,title,imageCover,slug,ratingsQuantity,isFreeShipping,images,_id&sort=-sold`;
export const HOME_MOST_RATING_PRODUCT_QUERY = `?limit=4&fields=price,stock,sold,title,imageCover,slug,ratingsQuantity,isFreeShipping,images,_id&sort=-ratingsAverage`;
export const HOME_NEWEST_PRODUCT_QUERY = `?limit=8&fields=price,stock,sold,title,imageCover,slug,ratingsQuantity,isFreeShipping,images,_id&sort=-createdAt`;
export const HOME_BRANDS_QUERY = `?limit=50`;
export const HOME_Category_QUERY = `?limit=50`;
