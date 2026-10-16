# Graph Report - apps (2026-10-16)

## Corpus Check

- cluster-only mode — file stats not available

## Summary

- 2813 nodes · 6171 edges · 142 communities (111 shown, 31 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 56 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness

- Built from commit: `354310ea`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)

- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11
- Community 12
- Community 13
- Community 14
- Community 15
- Community 16
- Community 17
- Community 18
- Community 19
- Community 20
- Community 21
- Community 22
- Community 23
- Community 24
- Community 25
- Community 26
- Community 27
- Community 28
- Community 29
- Community 30
- Community 31
- Community 32
- Community 33
- Community 34
- Community 35
- Community 36
- Community 37
- Community 38
- Community 39
- Community 40
- Community 41
- Community 42
- Community 43
- Community 44
- Community 45
- Community 46
- Community 47
- Community 48
- Community 49
- Community 50
- Community 51
- Community 52
- Community 53
- Community 54
- Community 55
- Community 56
- Community 57
- Community 58
- Community 59
- Community 60
- Community 61
- Community 62
- Community 63
- Community 64
- Community 65
- Community 66
- Community 67
- Community 68
- Community 69
- Community 70
- Community 71
- Community 72
- Community 73
- Community 74
- Community 75
- Community 76
- Community 77
- Community 78
- Community 79
- Community 80
- Community 81
- Community 82
- Community 83
- Community 84
- Community 85
- Community 86
- Community 87
- Community 88
- Community 89
- Community 90
- Community 91
- Community 92
- Community 93
- Community 94
- Community 95
- Community 96
- Community 97
- Community 98
- Community 99
- Community 100
- Community 101
- Community 102
- Community 103
- Community 104
- Community 105
- Community 106
- Community 107
- Community 108
- Community 109
- Community 110
- Community 111
- Community 112
- Community 113
- Community 114
- Community 115
- Community 116
- Community 117
- Community 119
- Community 120
- Community 121
- Community 128
- Community 129
- Community 130
- Community 131
- Community 132
- Community 135
- Community 136
- Community 137
- Community 138
- Community 139
- Community 140

## God Nodes (most connected - your core abstractions)

1. `cn()` - 305 edges
2. `cn()` - 291 edges
3. `next-intl` - 47 edges
4. `ApiError` - 46 edges
5. `Button()` - 45 edges
6. `express` - 35 edges
7. `@hugeicons/core-free-icons` - 26 edges
8. `@hugeicons/react` - 26 edges
9. `mongoose` - 25 edges
10. `compilerOptions` - 24 edges

## Surprising Connections (you probably didn't know these)

- `softDeleteOne()` --calls--> `ApiError` [EXTRACTED]
  api/controllers/handlersFactory.ts → api/utils/apiError.ts
- `deleteOne()` --calls--> `ApiError` [EXTRACTED]
  api/controllers/handlersFactory.ts → api/utils/apiError.ts
- `ensureEmailAvailable()` --calls--> `ApiError` [EXTRACTED]
  api/controllers/userController.ts → api/utils/apiError.ts
- `ensureCurrentPasswordMatches()` --calls--> `ApiError` [EXTRACTED]
  api/controllers/userController.ts → api/utils/apiError.ts
- `CarouselAddresses()` --calls--> `cn()` [EXTRACTED]
  web/app/(website)/_components/CarouselAddresses.tsx → web/lib/utils.ts

## Import Cycles

- None detected.

## Communities (142 total, 31 thin omitted)

### Community 0 - "Community 0"

Cohesion: 0.05
Nodes (70): ref_components_ui_input_group, SignupForm(), Example(), ExampleWrapper(), Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup() (+62 more)

### Community 1 - "Community 1"

Cohesion: 0.03
Nodes (74): @biomejs/biome, radix-ui, @types/js-cookie, usehooks-ts, autoprefixer, axios, class-variance-authority, clsx (+66 more)

### Community 2 - "Community 2"

Cohesion: 0.04
Nodes (51): @diceui/tags-input, ref_input_otp, ref_radix_ui_react_avatar, ref_radix_ui_react_menubar, ref_radix_ui_react_progress, ref_radix_ui_react_radio_group, ref_radix_ui_react_slider, SidebarContent() (+43 more)

### Community 3 - "Community 3"

Cohesion: 0.03
Nodes (72): shadcn, shallowequal, @types/shallowequal, autoprefixer, axios, class-variance-authority, clsx, cmdk (+64 more)

### Community 4 - "Community 4"

Cohesion: 0.07
Nodes (49): d_zatshop_mono_packages_zod_dist_index_forgotpasswordformvalues, d_zatshop_mono_packages_zod_dist_index_forgotpasswordschema, d_zatshop_mono_packages_zod_dist_index_resetpasswordformschema, d_zatshop_mono_packages_zod_dist_index_resetpasswordformvalues, d_zatshop_mono_packages_zod_dist_index_signupformvalues, d_zatshop_mono_packages_zod_dist_index_signupinput, d_zatshop_mono_packages_zod_dist_index_updateloggeduserinput, d_zatshop_mono_packages_zod_dist_index_userpasswordchangeinput (+41 more)

### Community 5 - "Community 5"

Cohesion: 0.03
Nodes (63): directory, filename, port, i18n, api_locales_ar, api_locales_en, author, bugs (+55 more)

### Community 6 - "Community 6"

Cohesion: 0.03
Nodes (65): dependencies, autoprefixer, axios, class-variance-authority, clsx, cmdk, date-fns, debounce (+57 more)

### Community 7 - "Community 7"

Cohesion: 0.03
Nodes (65): dependencies, autoprefixer, axios, @base-ui/react, class-variance-authority, cloudinary, clsx, cmdk (+57 more)

### Community 8 - "Community 8"

Cohesion: 0.07
Nodes (31): d_zatshop_mono_packages_zod_dist_index_couponschema, d_zatshop_mono_packages_zod_dist_index_subcategoryschema, d_zatshop_mono_packages_zod_dist_index_userschema, ref_components_auth_resetnewpasswordform, ref_components_auth_verificationform, ref_components_settings_navigationbar, ref_next_types_routes, ref_radix_ui_react_label (+23 more)

### Community 9 - "Community 9"

Cohesion: 0.06
Nodes (37): ref_api_auth_nextauth_route, ref_components_emptycartmessage, ref_components_footer, ref_components_navbar, ref_components_restquerybutton, ref_components_settings_mobileordersfiltration, ref_components_settings_order_filters, ref_components_ui_button_group (+29 more)

### Community 10 - "Community 10"

Cohesion: 0.10
Nodes (32): ref_lucide_react, ref_radix_ui_react_scroll_area, ref_react_day_picker, BrandsTable(), CouponsTable(), CouponsTableSkeletonProps, AppSidebar(), navigation (+24 more)

### Community 11 - "Community 11"

Cohesion: 0.07
Nodes (44): getStripeSuccessUrl(), getStripeWebhookSecret(), AuthenticatedUser, CartIdParams, CheckoutCartItem, CheckoutCartProduct, checkoutSession, createCashOrder (+36 more)

### Community 12 - "Community 12"

Cohesion: 0.06
Nodes (34): ref_components_ui_separator, AuthOnly(), OnlyLogout(), Container(), ContainerProps, DRAWER_LINKS, DRAWER_LINKS_TYPE, Logo() (+26 more)

### Community 13 - "Community 13"

Cohesion: 0.06
Nodes (41): ref_radix_ui_react_dialog, ref_radix_ui_react_tooltip, SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetTitle() (+33 more)

### Community 14 - "Community 14"

Cohesion: 0.09
Nodes (39): getGoogleClientId(), getJwtConfig(), allowedTo(), auth, ensureSignupEmailAvailable, forgotPassword, google, googleClient (+31 more)

### Community 15 - "Community 15"

Cohesion: 0.08
Nodes (29): d_zatshop_mono_packages_zod_dist_index_createorderinput, d_zatshop_mono_packages_zod_dist_index_forgotpasswordinput, d_zatshop_mono_packages_zod_dist_index_loginformvalues, d_zatshop_mono_packages_zod_dist_index_logininput, d_zatshop_mono_packages_zod_dist_index_resetpasswordinput, d_zatshop_mono_packages_zod_dist_index_verifyresetcodeinput, ref_axios, ref_stripe (+21 more)

### Community 16 - "Community 16"

Cohesion: 0.06
Nodes (35): d_zatshop_mono_apps_web_app_dashboard_types_api, d_zatshop_mono_apps_web_app_dashboard_types_brands, d_zatshop_mono_apps_web_app_dashboard_types_categories, d_zatshop_mono_apps_web_app_dashboard_types_coupons, d_zatshop_mono_apps_web_app_dashboard_types_pagination, d_zatshop_mono_apps_web_app_dashboard_types_product, d_zatshop_mono_apps_web_app_dashboard_types_subcategories, d_zatshop_mono_apps_web_app_dashboard_types_users (+27 more)

### Community 17 - "Community 17"

Cohesion: 0.08
Nodes (31): ref_cmdk, ref_radix_ui_react_popover, ComboBox(), Props, AsyncSelect(), AsyncSelectProps, Option, Command() (+23 more)

### Community 18 - "Community 18"

Cohesion: 0.07
Nodes (39): Toast, ToastAction, ToastActionElement, ToastClose, ToastDescription, ToastProps, web_app_dashboard_components_ui_toast_toastprovider, ToastTitle (+31 more)

### Community 19 - "Community 19"

Cohesion: 0.12
Nodes (26): debounce, next-intl, ref_nuqs, CouponFiltration(), LanguagesDropdown(), OrdersFiltration(), useOrdersQuery(), SearchInput() (+18 more)

### Community 20 - "Community 20"

Cohesion: 0.06
Nodes (25): d_zatshop_mono_packages_zod_dist_index_loginschema, ref_components_container, ref_components_settings_addressestab, ref_components_settings_profiletab, ref_components_shippingsummary, ref_next_auth, handler, NextAuthOptions (+17 more)

### Community 21 - "Community 21"

Cohesion: 0.07
Nodes (28): ref_components_filtrationsidebar, ref_components_herosection, ref_components_pagination, ref_components_sectionheader, ref_components_ui_drawer, ref_components_ui_empty, ref_components_ui_select, ref_components_ui_spinner (+20 more)

### Community 22 - "Community 22"

Cohesion: 0.05
Nodes (24): ref_clsx, ref_radix_ui_react_checkbox, ref_radix_ui_react_switch, ref_react_resizable_panels, ref_tailwind_merge, SectionHeader(), SectionHeaderProps, AccordionContent() (+16 more)

### Community 23 - "Community 23"

Cohesion: 0.07
Nodes (19): ref_components_ui_badge, ref_next, ref_path, metadata, addCartItemAction(), SearchModalProps, initialWishlist, metadata (+11 more)

### Community 24 - "Community 24"

Cohesion: 0.13
Nodes (23): isDevelopmentEnvironment(), getPublicErrorResponse(), globalError(), sendErrorForDevelopment(), sendErrorForProduction(), createValidationError(), ERROR_MESSAGES, ErrorMessageDefinition (+15 more)

### Community 25 - "Community 25"

Cohesion: 0.09
Nodes (28): ProductDocument, ProductEntity, ProductImage, ProductImageCover, ProductModel, ProductQuery, productSchema, RatingAggregationResult (+20 more)

### Community 26 - "Community 26"

Cohesion: 0.17
Nodes (20): d_zatshop_mono_packages_zod_dist_index_categoryschema, d_zatshop_mono_packages_zod_dist_index_productformschema, ref_types_coupons, BaseCategoryDialogProps, CategoryDialogCreate, CategoryDialogEdit, CategoryDialogProps, createDefaultValues (+12 more)

### Community 27 - "Community 27"

Cohesion: 0.11
Nodes (22): d_zatshop_mono_packages_zod_dist_index_reviewformschema, d_zatshop_mono_packages_zod_dist_index_reviewformvalues, d_zatshop_mono_packages_zod_dist_index_updatereviewformvalues, ref_components_morereviews, ref_components_ui_alert, ref_components_ui_avatar, ref_components_ui_breadcrumb, ref_components_ui_dialog (+14 more)

### Community 28 - "Community 28"

Cohesion: 0.10
Nodes (30): createUser, deleteLoggedUser, deleteUser, ensureCurrentPasswordMatches(), ensureEmailAvailable(), ensureLoggedUserCurrentPassword, ensureLoggedUserEmailAvailable, ensureNewUserEmailAvailable (+22 more)

### Community 29 - "Community 29"

Cohesion: 0.11
Nodes (26): createProduct, deleteProduct, getProduct, getProducts, productFilesFromRequest(), productsUploadDirectory, ProductUploadFiles, saveProductImage() (+18 more)

### Community 30 - "Community 30"

Cohesion: 0.06
Nodes (19): @base-ui/react, AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter(), AlertDialogHeader(), AlertDialogMedia() (+11 more)

### Community 31 - "Community 31"

Cohesion: 0.07
Nodes (16): ref_components_example, ref_components_ui_alert_dialog, ref_components_ui_combobox, ref_components_ui_field, ref_components_ui_item, ref_components_ui_popover, ref_components_ui_radio_group, ref_components_ui_scroll_area (+8 more)

### Community 32 - "Community 32"

Cohesion: 0.09
Nodes (29): ref_components_ui_toast, Action, ActionType, actionTypes, addToRemoveQueue(), dispatch(), genId(), listeners (+21 more)

### Community 33 - "Community 33"

Cohesion: 0.10
Nodes (24): app, connectToDatabase(), dbConnection(), CartItemForMigration, directProductFields(), Image, imageList(), LegacyCartItem (+16 more)

### Community 34 - "Community 34"

Cohesion: 0.11
Nodes (21): createOne(), deleteOne(), getAll(), getModelName(), getOne(), ImageFields, isProduct(), isProductsCollection() (+13 more)

### Community 35 - "Community 35"

Cohesion: 0.07
Nodes (28): compilerOptions, allowJs, checkJs, declaration, declarationMap, emitDecoratorMetadata, esModuleInterop, experimentalDecorators (+20 more)

### Community 36 - "Community 36"

Cohesion: 0.12
Nodes (20): d_zatshop_mono_packages_zod_dist_index_brandformvalues, d_zatshop_mono_packages_zod_dist_index_brandschema, BrandDialog(), BrandDialogProps, defaultValues, BrandFiltration(), DeleteBrandDialog(), ProductsFiltration() (+12 more)

### Community 37 - "Community 37"

Cohesion: 0.08
Nodes (26): dependencies, bcryptjs, body-parser, compression, cors, dotenv, express, express-async-handler (+18 more)

### Community 38 - "Community 38"

Cohesion: 0.08
Nodes (26): devDependencies, eslint, jest, mongodb, mongodb-memory-server, nodemon, prettier, @repo/eslint-config (+18 more)

### Community 39 - "Community 39"

Cohesion: 0.13
Nodes (20): d_zatshop_mono_packages_zod_dist_index_categoryformvalues, ref_radix_ui_react_collapsible, CategoriesTable(), SubcategoriesTable, CategoriesFiltrationbar(), CategoryDialog(), CategoryDeleteDialog(), Collapsible() (+12 more)

### Community 40 - "Community 40"

Cohesion: 0.13
Nodes (20): addAddressToUser, getAddress, myAddresses, removeAddress, updateAddress, addProductToWishlist, myWishlist, removeProductFromWishlist (+12 more)

### Community 41 - "Community 41"

Cohesion: 0.09
Nodes (19): ref_radix_ui_react_alert_dialog, AlertDialogAction(), AlertDialogCancel(), AlertDialogContent(), AlertDialogDescription(), AlertDialogFooter(), AlertDialogHeader(), AlertDialogOverlay() (+11 more)

### Community 42 - "Community 42"

Cohesion: 0.16
Nodes (20): CoverUpload(), CoverUploadProps, CoverUploadProps, ProductImageCoverInput(), Alert(), AlertContent(), AlertDescription(), AlertIcon() (+12 more)

### Community 43 - "Community 43"

Cohesion: 0.13
Nodes (18): createCategory, deleteAll, deleteCategory, getCategories, getCategory, resizeImage, setCategorySlug(), updateCategory (+10 more)

### Community 44 - "Community 44"

Cohesion: 0.10
Nodes (15): Brand, brandSchema, Contact, ContactModel, contactSchema, CouponEntity, CouponModel, couponSchema (+7 more)

### Community 45 - "Community 45"

Cohesion: 0.15
Nodes (16): d_zatshop_mono_packages_zod_dist_index_createuserinput, d_zatshop_mono_packages_zod_dist_index_userformvalues, QUERY_KEY_ENUM, CATEGORIES_KEY, ORDERS_KEY, USERS_KEY, fetchOrders(), useOrdersQuery() (+8 more)

### Community 46 - "Community 46"

Cohesion: 0.12
Nodes (19): ref_radix_ui_react_separator, ref_radix_ui_react_slot, ButtonGroup(), ButtonGroupSeparator(), ButtonGroupText(), buttonGroupVariants, Item(), ItemActions() (+11 more)

### Community 47 - "Community 47"

Cohesion: 0.10
Nodes (20): aliases, components, hooks, lib, ui, utils, iconLibrary, registries (+12 more)

### Community 48 - "Community 48"

Cohesion: 0.14
Nodes (16): d_zatshop_mono_packages_zod_dist_index_checkoutorderformschema, d_zatshop_mono_packages_zod_dist_index_checkoutorderformvalues, ref_components_paymentsmethods, ref_zod, refreshCart(), ChooseMethodsPage(), AddressDialog(), AddressDialogProps (+8 more)

### Community 49 - "Community 49"

Cohesion: 0.16
Nodes (17): createBrand, deleteAll, deleteBrand, getBrand, getBrands, resizeImage, setBrandSlug(), updateBrand (+9 more)

### Community 50 - "Community 50"

Cohesion: 0.15
Nodes (15): ref_components_ui_accordion, ref_components_ui_checkbox, ref_components_ui_slider, ApplyButton(), Brands(), Categories(), FilterContext, FilterContextType (+7 more)

### Community 51 - "Community 51"

Cohesion: 0.15
Nodes (14): js-cookie, ref_radix_ui_react_dropdown_menu, DropdownMenu(), DropdownMenuCheckboxItem(), DropdownMenuContent(), DropdownMenuItem(), DropdownMenuLabel(), DropdownMenuRadioGroup() (+6 more)

### Community 52 - "Community 52"

Cohesion: 0.14
Nodes (11): AppNavbar(), iconMap, PAYMENT_METHODS, PaymentMethod, PaymentMethodCard(), PaymentMethodCardProps, PaymentSelectorProps, ProductCardProps (+3 more)

### Community 53 - "Community 53"

Cohesion: 0.14
Nodes (15): ref_class_variance_authority, ref_radix_ui_react_toggle, ref_radix_ui_react_toggle_group, Empty(), EmptyContent(), EmptyDescription(), EmptyHeader(), EmptyMedia() (+7 more)

### Community 54 - "Community 54"

Cohesion: 0.14
Nodes (14): cloudinary, ref_crypto, imageTransformationDetector, ACTION_NOTIFICATIONS_MESSAGES, AVATAR_IMAGE_TRANSFORMATION, BLOGS_FILTRATION_FIELDS, BLOGS_SORT_FIELDS, PRISMA_USER_INFO_FIELDS_SELECT (+6 more)

### Community 55 - "Community 55"

Cohesion: 0.18
Nodes (15): CarouselAddresses(), Carousel(), CarouselApi, CarouselContent(), CarouselContext, CarouselContextProps, CarouselItem(), CarouselNext() (+7 more)

### Community 56 - "Community 56"

Cohesion: 0.11
Nodes (17): aliases, components, hooks, lib, ui, utils, iconLibrary, rsc (+9 more)

### Community 57 - "Community 57"

Cohesion: 0.20
Nodes (14): d_zatshop_mono_packages_zod_dist_index_productformvalues, DeleteProductDialog(), ProductDialog(), ProductsTable(), createProduct(), deleteProduct(), fetchProduct(), fetchProducts() (+6 more)

### Community 58 - "Community 58"

Cohesion: 0.20
Nodes (14): d_zatshop_mono_packages_zod_dist_index_subcategoryformvalues, GeneralInfoTab(), DeleteSubcategoryDialog(), SubcategoryDialog(), createSubCategory(), deleteSubcategory(), fetchSubcategories(), fetchSubcategory() (+6 more)

### Community 59 - "Community 59"

Cohesion: 0.12
Nodes (10): ref_radix_ui_react_context_menu, ContextMenuCheckboxItem(), ContextMenuContent(), ContextMenuItem(), ContextMenuLabel(), ContextMenuRadioItem(), ContextMenuSeparator(), ContextMenuShortcut() (+2 more)

### Community 60 - "Community 60"

Cohesion: 0.21
Nodes (14): createFilterObj(), createReview, deleteReview, ensureReviewCanBeDeleted, ensureReviewOwner, getReview, getReviews, preventDuplicateReview (+6 more)

### Community 61 - "Community 61"

Cohesion: 0.18
Nodes (11): RestQueryButton(), DeleteAddressDialog(), Filter, filters, Empty(), EmptyContent(), EmptyDescription(), EmptyHeader() (+3 more)

### Community 62 - "Community 62"

Cohesion: 0.12
Nodes (9): ContextMenuCheckboxItem(), ContextMenuContent(), ContextMenuItem(), ContextMenuLabel(), ContextMenuRadioItem(), ContextMenuSeparator(), ContextMenuShortcut(), ContextMenuSubTrigger() (+1 more)

### Community 63 - "Community 63"

Cohesion: 0.23
Nodes (13): getEmailPort(), getNodeEnvironment(), getPort(), getRequiredEnv(), getStripeSecretKey(), isNodeEnvironment(), NodeEnvironment, nodeEnvironments (+5 more)

### Community 64 - "Community 64"

Cohesion: 0.21
Nodes (12): createFilterObj, createSubCategory, deleteSubCategory, getSubCategories, getSubCategory, setCategoryIdBody(), setSubcategorySlug(), updateSubCategory (+4 more)

### Community 65 - "Community 65"

Cohesion: 0.18
Nodes (11): Category, CategoryDocument, CategoryModel, categorySchema, subCategorySchema, runSeed(), seedBrands(), seedCategories() (+3 more)

### Community 66 - "Community 66"

Cohesion: 0.13
Nodes (12): extends, $schema, tasks, typecheck, outputs, //, apiError, apiPaginatedResponse (+4 more)

### Community 67 - "Community 67"

Cohesion: 0.23
Nodes (12): d_zatshop_mono_packages_zod_dist_index_couponformvalues, @tanstack/react-query, CreateCouponDialog(), DeleteCouponsDialog(), createCoupon(), deleteCoupons(), fetchCoupons(), updateCoupons() (+4 more)

### Community 68 - "Community 68"

Cohesion: 0.17
Nodes (14): ref_embla_carousel_react, Carousel(), CarouselApi, CarouselContent(), CarouselContext, CarouselContextProps, CarouselItem(), CarouselNext() (+6 more)

### Community 69 - "Community 69"

Cohesion: 0.21
Nodes (11): createContact, deleteContact, getContact, getContacts, updateContact, executeDeletedMiddleware(), router, d_zatshop_mono_packages_zod_dist_index_contactparamsschema (+3 more)

### Community 70 - "Community 70"

Cohesion: 0.18
Nodes (10): ref_components_ui_carousel, embla-carousel-autoplay, embla-carousel-fade, CategoryCard(), CategoryCardProps, CategoryCarousel(), CategoryCarouselProps, defaultItemsPerView (+2 more)

### Community 71 - "Community 71"

Cohesion: 0.14
Nodes (14): devDependencies, @biomejs/biome, eslint, postcss, prettier, @repo/eslint-config, tailwindcss, @tailwindcss/postcss (+6 more)

### Community 72 - "Community 72"

Cohesion: 0.18
Nodes (12): Item(), ItemActions(), ItemContent(), ItemDescription(), ItemFooter(), ItemGroup(), ItemHeader(), ItemMedia() (+4 more)

### Community 73 - "Community 73"

Cohesion: 0.15
Nodes (13): devDependencies, eslint, postcss, @repo/eslint-config, stripe, tailwindcss, @tailwindcss/postcss, tw-animate-css (+5 more)

### Community 74 - "Community 74"

Cohesion: 0.17
Nodes (8): ref_radix_ui_react_select, SelectContent(), SelectItem(), SelectLabel(), SelectScrollDownButton(), SelectScrollUpButton(), SelectSeparator(), SelectTrigger()

### Community 75 - "Community 75"

Cohesion: 0.23
Nodes (10): ref_recharts, ChartConfig, ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartTooltipContent(), getPayloadConfigFromPayload() (+2 more)

### Community 76 - "Community 76"

Cohesion: 0.17
Nodes (8): ref_vaul, DrawerContent(), DrawerDescription(), DrawerFooter(), DrawerHeader(), DrawerOverlay(), DrawerTitle(), DrawerTrigger()

### Community 77 - "Community 77"

Cohesion: 0.18
Nodes (11): Field(), FieldContent(), FieldDescription(), FieldError(), FieldGroup(), FieldLabel(), FieldLegend(), FieldSeparator() (+3 more)

### Community 78 - "Community 78"

Cohesion: 0.18
Nodes (11): Field(), FieldContent(), FieldDescription(), FieldError(), FieldGroup(), FieldLabel(), FieldLegend(), FieldSeparator() (+3 more)

### Community 79 - "Community 79"

Cohesion: 0.23
Nodes (10): FormControl(), FormDescription(), FormFieldContext, FormFieldContextValue, FormItem(), FormItemContext, FormItemContextValue, FormLabel() (+2 more)

### Community 80 - "Community 80"

Cohesion: 0.27
Nodes (9): createCoupon, deleteCoupon, getCoupon, getCoupons, updateCoupon, router, d_zatshop_mono_packages_zod_dist_index_couponparamsschema, d_zatshop_mono_packages_zod_dist_index_createcouponschema (+1 more)

### Community 81 - "Community 81"

Cohesion: 0.20
Nodes (10): ref_radix_ui_react_navigation_menu, NavigationMenu(), NavigationMenuContent(), NavigationMenuIndicator(), NavigationMenuItem(), NavigationMenuLink(), NavigationMenuList(), NavigationMenuTrigger() (+2 more)

### Community 82 - "Community 82"

Cohesion: 0.20
Nodes (10): ref_radix_ui_react_toast, Toast, ToastAction, ToastActionElement, ToastClose, ToastDescription, ToastProps, ToastTitle (+2 more)

### Community 83 - "Community 83"

Cohesion: 0.20
Nodes (7): GeneralInfoTabProps, UploadedImage, ImageItem, SelectableImageItemProps, SelectImagesBoxProps, UploaderImages(), UploaderImagesProps

### Community 84 - "Community 84"

Cohesion: 0.18
Nodes (8): DialogClose, DialogContent(), DialogDescription(), DialogFooter(), DialogHeader(), DialogOverlay(), DialogTitle(), DialogTrigger()

### Community 85 - "Community 85"

Cohesion: 0.18
Nodes (6): SheetContent(), SheetDescription(), SheetFooter(), SheetHeader(), SheetOverlay(), SheetTitle()

### Community 86 - "Community 86"

Cohesion: 0.24
Nodes (9): ref_components_ui_textarea, InputGroup(), InputGroupAddon(), inputGroupAddonVariants, InputGroupButton(), inputGroupButtonVariants, InputGroupInput(), InputGroupText() (+1 more)

### Community 87 - "Community 87"

Cohesion: 0.29
Nodes (7): Card(), CardAction(), CardContent(), CardDescription(), CardFooter(), CardHeader(), CardTitle()

### Community 88 - "Community 88"

Cohesion: 0.22
Nodes (9): NavigationMenu(), NavigationMenuContent(), NavigationMenuIndicator(), NavigationMenuItem(), NavigationMenuLink(), NavigationMenuList(), NavigationMenuPositioner(), NavigationMenuTrigger() (+1 more)

### Community 89 - "Community 89"

Cohesion: 0.22
Nodes (9): scripts, build, clean, dev, lint, start, start:dev, test (+1 more)

### Community 91 - "Community 91"

Cohesion: 0.25
Nodes (8): @radix-ui/react-use-controllable-state, Rating(), RatingButton(), RatingButtonProps, RatingContext, RatingContextValue, RatingProps, useRating()

### Community 92 - "Community 92"

Cohesion: 0.25
Nodes (6): ref_vercel_analytics, web_app_dashboard_app_locale_globals, _Inter, metadata, _Tajawal, AuthSessionProvider()

### Community 93 - "Community 93"

Cohesion: 0.28
Nodes (8): InputGroup(), InputGroupAddon(), inputGroupAddonVariants, InputGroupButton(), inputGroupButtonVariants, InputGroupInput(), InputGroupText(), InputGroupTextarea()

### Community 94 - "Community 94"

Cohesion: 0.28
Nodes (7): AUTHENTICATION_ROUTES, AUTHENTICATION_ROUTES_ENUMS, LOGIN_PAGE, SIGNUP_PAGE, PRIVATE_ROUTES, config, initIntlMiddleware

### Community 95 - "Community 95"

Cohesion: 0.28
Nodes (7): defaultLocale, EXTENDED_LANGUAGES, languages, LANGUAGES_FLAGS, localeLabels, locales, supportedLanguages

### Community 96 - "Community 96"

Cohesion: 0.22
Nodes (5): FetchParams, FetchResult, LoadMoreProps, mockProducts, Product

### Community 97 - "Community 97"

Cohesion: 0.22
Nodes (7): Pagination(), PaginationContent(), PaginationEllipsis(), PaginationLink(), PaginationLinkProps, PaginationNext(), PaginationPrevious()

### Community 98 - "Community 98"

Cohesion: 0.25
Nodes (6): d_zatshop_mono_packages_i18n_dist_index_getsharedmessages, ext_packages_i18n_dist_index_js, getPathname, Link, redirect, routing

### Community 99 - "Community 99"

Cohesion: 0.25
Nodes (7): compilerOptions, paths, plugins, exclude, extends, include, @repo/typescript-config/nextjs.json

### Community 101 - "Community 101"

Cohesion: 0.29
Nodes (6): compilerOptions, paths, exclude, extends, include, @repo/typescript-config/nextjs.json

### Community 102 - "Community 102"

Cohesion: 0.40
Nodes (3): d_zatshop_mono_packages_eslint_config_flat_nextconfig, d_zatshop_mono_packages_eslint_config_flat_serverconfig, ext_packages_eslint_config_flat_mjs

### Community 103 - "Community 103"

Cohesion: 0.33
Nodes (4): ref_radix_ui_react_accordion, AccordionContent(), AccordionItem(), AccordionTrigger()

### Community 104 - "Community 104"

Cohesion: 0.33
Nodes (5): ref_radix_ui_react_tabs, Tabs(), TabsContent(), TabsList(), TabsTrigger()

### Community 105 - "Community 105"

Cohesion: 0.47
Nodes (5): @tanstack/react-query-devtools, getQueryClient(), makeQueryClient(), Providers(), NOTE: Avoid useState when initializing the query client if you don't

### Community 108 - "Community 108"

Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, start

### Community 109 - "Community 109"

Cohesion: 0.50
Nodes (4): ProfileTab(), onProfileSubmit(), DirtyFieldsType, getDirtyValues()

### Community 110 - "Community 110"

Cohesion: 0.50
Nodes (4): Alert(), AlertDescription(), AlertTitle(), alertVariants

### Community 111 - "Community 111"

Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, start

### Community 112 - "Community 112"

Cohesion: 0.50
Nodes (3): builds, routes, version

### Community 113 - "Community 113"

Cohesion: 0.50
Nodes (3): Cart, CartResponse, CartResponseItem

### Community 114 - "Community 114"

Cohesion: 0.50
Nodes (3): Address, User, UserRoles

## Knowledge Gaps

- **819 isolated node(s):** `filename`, `directory`, `port`, `nodeEnvironments`, `NodeEnvironment` (+814 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1180 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **31 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions

_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `Community 0` to `Community 4`, `Community 9`, `Community 12`, `Community 17`, `Community 21`, `Community 22`, `Community 23`, `Community 27`, `Community 30`, `Community 50`, `Community 52`, `Community 55`, `Community 61`, `Community 62`, `Community 70`, `Community 72`, `Community 74`, `Community 78`, `Community 79`, `Community 82`, `Community 84`, `Community 85`, `Community 86`, `Community 88`, `Community 91`, `Community 97`, `Community 110`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Why does `express` connect `Community 40` to `Community 64`, `Community 34`, `Community 5`, `Community 69`, `Community 43`, `Community 11`, `Community 28`, `Community 14`, `Community 80`, `Community 49`, `Community 24`, `Community 60`, `Community 29`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Why does `cn()` connect `Community 2` to `Community 8`, `Community 10`, `Community 13`, `Community 17`, `Community 18`, `Community 19`, `Community 26`, `Community 41`, `Community 42`, `Community 46`, `Community 51`, `Community 53`, `Community 57`, `Community 59`, `Community 68`, `Community 75`, `Community 76`, `Community 77`, `Community 81`, `Community 87`, `Community 93`, `Community 103`, `Community 104`, `Community 107`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **What connects `filename`, `directory`, `port` to the rest of the system?**
  _819 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.048618048618048616 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.02666666666666667 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.04223744292237443 - nodes in this community are weakly interconnected._
