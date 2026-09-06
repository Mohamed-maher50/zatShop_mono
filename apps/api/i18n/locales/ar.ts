const ar = {
  errors: {
    duplicateField: "القيمة {{value}} مستخدمة بالفعل. يرجى استخدام قيمة أخرى.",
    expiredToken: "انتهت صلاحية رمز الدخول. يرجى تسجيل الدخول مرة أخرى.",
    invalidToken: "رمز الدخول غير صالح. يرجى تسجيل الدخول مرة أخرى.",
    routeNotFound: "تعذر العثور على المسار: {{path}}",
    unexpected: "حدث خطأ غير متوقع.",
  },
  server: {
    running: "الخادم يعمل على المنفذ: {{port}}",
  },
} as const;

export default ar;
