enum AUTHENTICATION_ROUTES_ENUMS {
  LOGIN_PAGE = "/auth/login",
  SIGNUP_PAGE = "/auth/signUp",
}
export const PRIVATE_ROUTES = ["/dashboard"];
export const AUTHENTICATION_ROUTES: string[] = Object.values(
  AUTHENTICATION_ROUTES_ENUMS,
);
