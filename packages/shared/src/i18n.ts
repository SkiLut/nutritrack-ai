// Minimal i18n dictionary shared between mobile and web.
// Ukrainian is the default locale.

export type Locale = "uk" | "en";

export const SUPPORTED_LOCALES: Locale[] = ["uk", "en"];
export const DEFAULT_LOCALE: Locale = "uk";

export type TranslationKey =
  | "app.name"
  | "app.tagline"
  | "common.save"
  | "common.cancel"
  | "common.delete"
  | "common.edit"
  | "common.add"
  | "common.continue"
  | "common.loading"
  | "common.error"
  | "common.retry"
  | "auth.login"
  | "auth.register"
  | "auth.logout"
  | "auth.email"
  | "auth.password"
  | "auth.name"
  | "auth.forgot"
  | "auth.with_google"
  | "auth.with_apple"
  | "auth.no_account"
  | "auth.have_account"
  | "tab.home"
  | "tab.diary"
  | "tab.analytics"
  | "tab.profile"
  | "home.today"
  | "home.calories_left"
  | "home.protein"
  | "home.fat"
  | "home.carbs"
  | "home.water"
  | "home.photo_food"
  | "home.scan_barcode"
  | "home.recommendations"
  | "diary.breakfast"
  | "diary.lunch"
  | "diary.dinner"
  | "diary.snack"
  | "diary.empty"
  | "diary.add_food"
  | "profile.age"
  | "profile.sex"
  | "profile.male"
  | "profile.female"
  | "profile.height"
  | "profile.weight"
  | "profile.goal"
  | "profile.goal_lose"
  | "profile.goal_maintain"
  | "profile.goal_gain"
  | "profile.activity"
  | "profile.activity_sedentary"
  | "profile.activity_light"
  | "profile.activity_moderate"
  | "profile.activity_active"
  | "profile.activity_very_active"
  | "profile.daily_calories"
  | "profile.bmi"
  | "analytics.weekly"
  | "analytics.monthly"
  | "analytics.weight_progress"
  | "water.title"
  | "water.add_glass"
  | "weight.title"
  | "weight.add"
  | "chat.title"
  | "chat.placeholder"
  | "scan.title"
  | "scan.hint"
  | "ai.analyzing"
  | "ai.detected";

export type Translations = Record<TranslationKey, string>;

export const translations: Record<Locale, Translations> = {
  uk: {
    "app.name": "NutriTrack AI",
    "app.tagline": "AI лічильник калорій та контроль харчування",
    "common.save": "Зберегти",
    "common.cancel": "Скасувати",
    "common.delete": "Видалити",
    "common.edit": "Редагувати",
    "common.add": "Додати",
    "common.continue": "Продовжити",
    "common.loading": "Завантаження…",
    "common.error": "Помилка",
    "common.retry": "Повторити",
    "auth.login": "Увійти",
    "auth.register": "Реєстрація",
    "auth.logout": "Вийти",
    "auth.email": "Email",
    "auth.password": "Пароль",
    "auth.name": "Імʼя",
    "auth.forgot": "Забули пароль?",
    "auth.with_google": "Увійти через Google",
    "auth.with_apple": "Увійти через Apple",
    "auth.no_account": "Ще немає акаунту? Створити",
    "auth.have_account": "Вже маєте акаунт? Увійти",
    "tab.home": "Головна",
    "tab.diary": "Щоденник",
    "tab.analytics": "Аналітика",
    "tab.profile": "Профіль",
    "home.today": "Сьогодні",
    "home.calories_left": "Залишилось калорій",
    "home.protein": "Білки",
    "home.fat": "Жири",
    "home.carbs": "Вуглеводи",
    "home.water": "Вода",
    "home.photo_food": "Сфотографувати їжу",
    "home.scan_barcode": "Сканувати штрихкод",
    "home.recommendations": "AI рекомендації",
    "diary.breakfast": "Сніданок",
    "diary.lunch": "Обід",
    "diary.dinner": "Вечеря",
    "diary.snack": "Перекус",
    "diary.empty": "Поки що нічого не додано",
    "diary.add_food": "Додати їжу",
    "profile.age": "Вік",
    "profile.sex": "Стать",
    "profile.male": "Чоловік",
    "profile.female": "Жінка",
    "profile.height": "Зріст (см)",
    "profile.weight": "Вага (кг)",
    "profile.goal": "Ціль",
    "profile.goal_lose": "Схуднення",
    "profile.goal_maintain": "Підтримка ваги",
    "profile.goal_gain": "Набір маси",
    "profile.activity": "Активність",
    "profile.activity_sedentary": "Мінімальна",
    "profile.activity_light": "Легка",
    "profile.activity_moderate": "Помірна",
    "profile.activity_active": "Висока",
    "profile.activity_very_active": "Дуже висока",
    "profile.daily_calories": "Денна норма калорій",
    "profile.bmi": "ІМТ",
    "analytics.weekly": "За тиждень",
    "analytics.monthly": "За місяць",
    "analytics.weight_progress": "Прогрес ваги",
    "water.title": "Трекер води",
    "water.add_glass": "+ Склянка (250 мл)",
    "weight.title": "Вага",
    "weight.add": "Додати вагу",
    "chat.title": "AI асистент",
    "chat.placeholder": "Запитайте про харчування…",
    "scan.title": "Сканування штрихкоду",
    "scan.hint": "Наведіть камеру на штрихкод продукту",
    "ai.analyzing": "AI аналізує фото…",
    "ai.detected": "Розпізнано",
  },
  en: {
    "app.name": "NutriTrack AI",
    "app.tagline": "AI-powered calorie counter & nutrition control",
    "common.save": "Save",
    "common.cancel": "Cancel",
    "common.delete": "Delete",
    "common.edit": "Edit",
    "common.add": "Add",
    "common.continue": "Continue",
    "common.loading": "Loading…",
    "common.error": "Error",
    "common.retry": "Retry",
    "auth.login": "Log in",
    "auth.register": "Sign up",
    "auth.logout": "Log out",
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.name": "Name",
    "auth.forgot": "Forgot password?",
    "auth.with_google": "Continue with Google",
    "auth.with_apple": "Continue with Apple",
    "auth.no_account": "No account yet? Sign up",
    "auth.have_account": "Have an account? Log in",
    "tab.home": "Home",
    "tab.diary": "Diary",
    "tab.analytics": "Analytics",
    "tab.profile": "Profile",
    "home.today": "Today",
    "home.calories_left": "Calories left",
    "home.protein": "Protein",
    "home.fat": "Fat",
    "home.carbs": "Carbs",
    "home.water": "Water",
    "home.photo_food": "Photograph food",
    "home.scan_barcode": "Scan barcode",
    "home.recommendations": "AI recommendations",
    "diary.breakfast": "Breakfast",
    "diary.lunch": "Lunch",
    "diary.dinner": "Dinner",
    "diary.snack": "Snack",
    "diary.empty": "Nothing logged yet",
    "diary.add_food": "Add food",
    "profile.age": "Age",
    "profile.sex": "Sex",
    "profile.male": "Male",
    "profile.female": "Female",
    "profile.height": "Height (cm)",
    "profile.weight": "Weight (kg)",
    "profile.goal": "Goal",
    "profile.goal_lose": "Lose weight",
    "profile.goal_maintain": "Maintain weight",
    "profile.goal_gain": "Gain muscle",
    "profile.activity": "Activity",
    "profile.activity_sedentary": "Sedentary",
    "profile.activity_light": "Light",
    "profile.activity_moderate": "Moderate",
    "profile.activity_active": "Active",
    "profile.activity_very_active": "Very active",
    "profile.daily_calories": "Daily calorie target",
    "profile.bmi": "BMI",
    "analytics.weekly": "Weekly",
    "analytics.monthly": "Monthly",
    "analytics.weight_progress": "Weight progress",
    "water.title": "Water tracker",
    "water.add_glass": "+ Glass (250 ml)",
    "weight.title": "Weight",
    "weight.add": "Add weight",
    "chat.title": "AI assistant",
    "chat.placeholder": "Ask about nutrition…",
    "scan.title": "Scan barcode",
    "scan.hint": "Point camera at the product barcode",
    "ai.analyzing": "AI is analysing the photo…",
    "ai.detected": "Detected",
  },
};

export function translate(locale: Locale, key: TranslationKey): string {
  return translations[locale][key] ?? translations[DEFAULT_LOCALE][key] ?? key;
}
