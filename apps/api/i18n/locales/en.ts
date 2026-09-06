const en = {
  errors: {
    duplicateField:
      "Duplicate field value: {{value}}. Please use another value!",
    expiredToken: "Expired Token. please login again",
    invalidToken: "Invalid Token. please login again",
    routeNotFound: "Can't find this route: {{path}}",
    unexpected: "An unexpected error occurred",
  },
  server: {
    running: "server is running in PORT: {{port}}",
  },
} as const;

export default en;
