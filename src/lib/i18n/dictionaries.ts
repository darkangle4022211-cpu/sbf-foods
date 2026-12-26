import type { Language } from "@/types/database";

export interface Dictionary {
  brandName: string;
  brandTagline: string;
  orderingFrom: string;
  changeBranch: string;
  detectingLocation: string;
  outsideRadiusTitle: string;
  outsideRadiusBody: string;
  switchToPickup: string;
  selectBranchTitle: string;
  selectBranchSubtitle: string;
  coordsPendingBadge: string;
  searchPlaceholder: string;
  dealsTitle: string;
  dealsSubtitle: string;
  dealPolicyRegular: string;
  dealPolicySpecial: string;
  dealPolicyDrink: string;
  menuTitle: string;
  addToCart: string;
  customize: string;
  soldOut: string;
  startingFrom: string;
  viewCart: string;
  itemsCount: string;
  cartTitle: string;
  emptyCartTitle: string;
  emptyCartBody: string;
  browseMenu: string;
  orderTypeDelivery: string;
  orderTypePickup: string;
  subtotal: string;
  discount: string;
  deliveryFee: string;
  freeDelivery: string;
  tax: string;
  total: string;
  minOrderNotice: string;
  minOrderError: string;
  promoPlaceholder: string;
  applyPromo: string;
  removePromo: string;
  checkoutTitle: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  orderNotes: string;
  paymentMethodLabel: string;
  paymentCodTitle: string;
  paymentCodDesc: string;
  placeOrder: string;
  placingOrder: string;
  selectSize: string;
  optionalAddons: string;
  specialInstructions: string;
  specialInstructionsPlaceholder: string;
  quantity: string;
  addItemToOrder: string;
  trackOrderNav: string;
  trackOrderTitle: string;
  trackOrderSubtitle: string;
  orderNumberLabel: string;
  phoneNumberLabel: string;
  findOrder: string;
  orderConfirmedTitle: string;
  orderConfirmedSubtitle: string;
  statusReceived: string;
  statusPreparing: string;
  statusOutForDelivery: string;
  statusReadyForPickup: string;
  statusCompleted: string;
  statusRejected: string;
  statusCancelled: string;
  orderAgain: string;
  callBranch: string;
  whatsappBranch: string;
  complaintsLabel: string;
  timingsLabel: string;
  closedNowNote: string;
  noSearchResults: string;
  clearSearch: string;
  requiredField: string;
  branchDisabledDelivery: string;
  adminLoginLink: string;
}

export const dictionaries: Record<Language, Dictionary> = {
  en: {
    brandName: "Sultan Bahoo Foods",
    brandTagline: "Pizza · Fast Food · Broast · BBQ",
    orderingFrom: "Ordering from",
    changeBranch: "Change",
    detectingLocation: "Finding your nearest SBF Foods branch…",
    outsideRadiusTitle: "Outside our delivery zone",
    outsideRadiusBody:
      "You are outside our delivery radius right now, but you can still place a quick pickup order from our nearest branch.",
    switchToPickup: "Order Pickup from Nearest Branch",
    selectBranchTitle: "Choose a Branch",
    selectBranchSubtitle:
      "Prices, deals, and item availability are specific to each branch.",
    coordsPendingBadge: "Map pin pending",
    searchPlaceholder: "Search pizza, zinger, shawarma, deals…",
    dealsTitle: "Value Deals & Combos",
    dealsSubtitle: "Branch-specific combos ready for quick ordering",
    dealPolicyRegular: "Deals include Regular Pizzas.",
    dealPolicySpecial: "Special pizzas incur extra charges.",
    dealPolicyDrink: "Served with Gourmet or Next cold drink.",
    menuTitle: "Full Menu",
    addToCart: "Add",
    customize: "Choose",
    soldOut: "Sold Out",
    startingFrom: "From",
    viewCart: "View Cart",
    itemsCount: "items",
    cartTitle: "Your Order",
    emptyCartTitle: "Your cart is empty",
    emptyCartBody: "Tap any deal or menu item to start building your order.",
    browseMenu: "Browse Menu",
    orderTypeDelivery: "Delivery",
    orderTypePickup: "Pickup",
    subtotal: "Subtotal",
    discount: "Discount",
    deliveryFee: "Delivery Fee",
    freeDelivery: "Free",
    tax: "Tax",
    total: "Total",
    minOrderNotice: "Minimum delivery order",
    minOrderError: "Minimum delivery order for this branch is",
    promoPlaceholder: "Discount code",
    applyPromo: "Apply",
    removePromo: "Remove",
    checkoutTitle: "Guest Checkout",
    customerName: "Your Full Name",
    customerPhone: "Mobile Number (e.g. 0329-6596015)",
    deliveryAddress: "Complete Delivery Address",
    orderNotes: "Order Note / Landmark (Optional)",
    paymentMethodLabel: "Payment Method",
    paymentCodTitle: "Cash on Delivery / Pickup",
    paymentCodDesc: "Pay in cash when your food arrives or at the counter.",
    placeOrder: "Confirm Order",
    placingOrder: "Placing Order…",
    selectSize: "Select Size / Option",
    optionalAddons: "Add Dips & Extras",
    specialInstructions: "Kitchen Notes (Optional)",
    specialInstructionsPlaceholder: "e.g., Less spicy, extra garlic sauce…",
    quantity: "Quantity",
    addItemToOrder: "Add to Cart",
    trackOrderNav: "Track Order",
    trackOrderTitle: "Track Your Order",
    trackOrderSubtitle:
      "Enter your order number and phone number to check live kitchen status.",
    orderNumberLabel: "Order Number",
    phoneNumberLabel: "Phone Number",
    findOrder: "Check Status",
    orderConfirmedTitle: "Order Received!",
    orderConfirmedSubtitle:
      "The branch kitchen has received your order and will start preparing it shortly.",
    statusReceived: "Received",
    statusPreparing: "Preparing",
    statusOutForDelivery: "Out for Delivery",
    statusReadyForPickup: "Ready for Pickup",
    statusCompleted: "Completed",
    statusRejected: "Rejected",
    statusCancelled: "Cancelled",
    orderAgain: "Order More Food",
    callBranch: "Call Branch",
    whatsappBranch: "WhatsApp",
    complaintsLabel: "Complaints",
    timingsLabel: "Hours",
    closedNowNote: "Branch may currently be outside opening hours",
    noSearchResults: "No matching items found at this branch.",
    clearSearch: "Show All Items",
    requiredField: "Please fill in this field.",
    branchDisabledDelivery: "Delivery is unavailable at this branch; pickup is open.",
    adminLoginLink: "Staff Console",
  },
  ur: {
    brandName: "سلطان باہو فوڈز",
    brandTagline: "پیزا · فاسٹ فوڈ · بروسٹ · بی بی کیو",
    orderingFrom: "آرڈر برانچ",
    changeBranch: "تبدیل کریں",
    detectingLocation: "آپ کی قریبی برانچ تلاش کی جا رہی ہے…",
    outsideRadiusTitle: "ڈیلیوری حدود سے باہر",
    outsideRadiusBody:
      "آپ فی الحال ہماری ڈیلیوری رینج سے باہر ہیں، لیکن آپ قریبی برانچ سے پک اپ آرڈر کر سکتے ہیں۔",
    switchToPickup: "قریبی برانچ سے پک اپ آرڈر کریں",
    selectBranchTitle: "برانچ منتخب کریں",
    selectBranchSubtitle: "ہر برانچ کی قیمتیں، ڈیلز اور دستیابی مختلف ہے۔",
    coordsPendingBadge: "لوکیشن زیرِ تکمیل",
    searchPlaceholder: "پیزا، زنگر، شوارما یا ڈیل تلاش کریں…",
    dealsTitle: "اسپیشل ڈیلز اور کومبوز",
    dealsSubtitle: "منتخب برانچ کی دستیاب ڈیلز",
    dealPolicyRegular: "ڈیل میں ریگولر پیزا ہوں گے۔",
    dealPolicySpecial: "اسپیشل پیزا کے ایکسٹرا چارجز ہوں گے۔",
    dealPolicyDrink: "ڈیل کے ساتھ گورمے یا نیکسٹ کی بوتل ہو گی۔",
    menuTitle: "مکمل مینو",
    addToCart: "شامل کریں",
    customize: "منتخب کریں",
    soldOut: "ختم ہو گیا",
    startingFrom: "شروع از",
    viewCart: "کارٹ دیکھیں",
    itemsCount: "آئٹمز",
    cartTitle: "آپ کا آرڈر",
    emptyCartTitle: "آپ کا کارٹ خالی ہے",
    emptyCartBody: "آرڈر شروع کرنے کے لیے کوئی ڈیل یا مینو آئٹم شامل کریں۔",
    browseMenu: "مینو دیکھیں",
    orderTypeDelivery: "ہوم ڈیلیوری",
    orderTypePickup: "پک اپ",
    subtotal: "ذیلی رقم",
    discount: "رعایت",
    deliveryFee: "ڈیلیوری فیس",
    freeDelivery: "مفت",
    tax: "ٹیکس",
    total: "کل رقم",
    minOrderNotice: "کم از کم ڈیلیوری آرڈر",
    minOrderError: "اس برانچ کے لیے کم از کم ڈیلیوری آرڈر ہے",
    promoPlaceholder: "ڈسکاؤنٹ کوڈ",
    applyPromo: "لاگو کریں",
    removePromo: "ہٹائیں",
    checkoutTitle: "آرڈر کی تفصیلات",
    customerName: "آپ کا پورا نام",
    customerPhone: "موبائل نمبر (مثلاً 0329-6596015)",
    deliveryAddress: "مکمل ڈیلیوری پتہ",
    orderNotes: "اضافی ہدایت یا قریبی نشانی (اختیاری)",
    paymentMethodLabel: "ادائیگی کا طریقہ",
    paymentCodTitle: "کیش آن ڈیلیوری / پک اپ",
    paymentCodDesc: "کھانا ملنے پر یا کاؤنٹر پر نقد ادائیگی کریں۔",
    placeOrder: "آرڈر کنفرم کریں",
    placingOrder: "آرڈر بھیجا جا رہا ہے…",
    selectSize: "سائز / آپشن منتخب کریں",
    optionalAddons: "ایکسٹرا ڈپس اور ساسز",
    specialInstructions: "کچن کے لیے ہدایات (اختیاری)",
    specialInstructionsPlaceholder: "مثلاً: مرچ کم رکھیں، ایکسٹرا گارلک ساس…",
    quantity: "تعداد",
    addItemToOrder: "کارٹ میں شامل کریں",
    trackOrderNav: "آرڈر ٹریک کریں",
    trackOrderTitle: "اپنا آرڈر ٹریک کریں",
    trackOrderSubtitle:
      "لائیو اسٹیٹس دیکھنے کے لیے آرڈر نمبر اور موبائل نمبر درج کریں۔",
    orderNumberLabel: "آرڈر نمبر",
    phoneNumberLabel: "موبائل نمبر",
    findOrder: "اسٹیٹس دیکھیں",
    orderConfirmedTitle: "آرڈر موصول ہو گیا!",
    orderConfirmedSubtitle:
      "برانچ کچن کو آپ کا آرڈر مل گیا ہے اور جلد تیاری شروع ہو جائے گی۔",
    statusReceived: "موصول ہو گیا",
    statusPreparing: "تیاری جاری ہے",
    statusOutForDelivery: "ڈیلیوری کے لیے روانہ",
    statusReadyForPickup: "پک اپ کے لیے تیار",
    statusCompleted: "مکمل ہو گیا",
    statusRejected: "منسوخ (برانچ کی جانب سے)",
    statusCancelled: "منسوخ",
    orderAgain: "مزید آرڈر کریں",
    callBranch: "برانچ کو کال کریں",
    whatsappBranch: "واٹس ایپ",
    complaintsLabel: "شکایات",
    timingsLabel: "اوقاتِ کار",
    closedNowNote: "ممکن ہے یہ برانچ اس وقت کھلی نہ ہو",
    noSearchResults: "اس برانچ میں کوئی ملتا جلتا آئٹم نہیں ملا۔",
    clearSearch: "تمام مینو دیکھیں",
    requiredField: "براہِ کرم یہ خانہ پُر کریں۔",
    branchDisabledDelivery: "اس برانچ پر ڈیلیوری دستیاب نہیں، پک اپ کھلا ہے۔",
    adminLoginLink: "اسٹاف پینل",
  },
};

export function pickLocalized(
  lang: Language,
  enText: string | null | undefined,
  urText?: string | null
): string {
  if (lang === "ur" && urText && urText.trim().length > 0) {
    return urText;
  }
  return enText ?? "";
}

export function formatPkr(amount: number): string {
  return `Rs. ${amount.toLocaleString("en-PK")}`;
}
