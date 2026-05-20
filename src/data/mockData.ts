// ===== TYPE DEFINITIONS =====

export interface Category {
  id: number;
  slug: string;
  title: string;
  count: number;
  icon: string;
}

export interface Brand {
  id: number;
  name: string;
  country: string;
}

export interface Product {
  id: number;
  slug: string;
  title: string;
  categorySlug: string;
  brandId: number;
  country: string;
  price: number;
  oldPrice?: number;
  status: "available" | "order" | "low" | "new";
  image: string;
  description: string;
  specs: Record<string, string>;
  isNew: boolean;
  isPopular: boolean;
}

export interface Advantage {
  id: number;
  title: string;
  description: string;
  icon: string;
}

// ===== DATA =====

export const categories: Category[] = [
  { id: 1, slug: "pos-monobloki", title: "POS-моноблоки", count: 24, icon: "Monitor" },
  { id: 2, slug: "vesovoe", title: "Весовое оборудование", count: 38, icon: "Scale" },
  { id: 3, slug: "holodilnoe", title: "Холодильное оборудование", count: 56, icon: "Snowflake" },
  { id: 4, slug: "kuhonnoe", title: "Кухонное оборудование", count: 72, icon: "ChefHat" },
  { id: 5, slug: "nejtralnoe", title: "Нейтральное оборудование", count: 45, icon: "Package" },
  { id: 6, slug: "upakovochnoe", title: "Упаковочное оборудование", count: 18, icon: "Box" },
  { id: 7, slug: "kassovoe", title: "Кассовое оборудование", count: 31, icon: "CreditCard" },
  { id: 8, slug: "linii-razdachi", title: "Линии раздачи", count: 15, icon: "UtensilsCrossed" },
  { id: 9, slug: "kofejnoe", title: "Кофейное оборудование", count: 22, icon: "Coffee" },
  { id: 10, slug: "rashodniki", title: "Расходные материалы", count: 93, icon: "Layers" },
];

export const brands: Brand[] = [
  { id: 1, name: "Hicold", country: "Россия" },
  { id: 2, name: "Масса-К", country: "Россия" },
  { id: 3, name: "Fiorenzato", country: "Италия" },
  { id: 4, name: "Cryspi", country: "Россия" },
  { id: 5, name: "KEF", country: "Турция" },
  { id: 6, name: "Viatto", country: "Китай" },
  { id: 7, name: "Abat", country: "Россия" },
  { id: 8, name: "iMin", country: "Китай" },
  { id: 9, name: "Atesy", country: "Россия" },
  { id: 10, name: "Gastrorag", country: "Германия" },
];

export const products: Product[] = [
  {
    id: 1,
    slug: "imin-d4-pro",
    title: "iMin D4 Pro — POS-моноблок с принтером",
    categorySlug: "pos-monobloki",
    brandId: 8,
    country: "Китай",
    price: 289000,
    oldPrice: 345000,
    status: "available",
    image: "/images/products/pos-terminal.jpg",
    description:
      "Профессиональный POS-моноблок iMin D4 Pro со встроенным термопринтером чеков 80 мм. Идеально подходит для ресторанов, кафе и розничной торговли. 14-дюймовый сенсорный дисплей, процессор RK3568, 2 ГБ ОЗУ.",
    specs: {
      "Дисплей": "14\" IPS сенсорный",
      "Процессор": "RK3568 Quad-Core",
      "ОЗУ": "2 ГБ DDR4",
      "Принтер": "Термопринтер 80 мм",
      "ОС": "Android 11",
      "Габариты": "380 × 210 × 420 мм",
      "Гарантия": "12 месяцев",
    },
    isNew: true,
    isPopular: true,
  },
  {
    id: 2,
    slug: "massa-k-mk-15-2",
    title: "Масса-К MK-15.2-ТН21 — Торговые весы",
    categorySlug: "vesovoe",
    brandId: 2,
    country: "Россия",
    price: 148500,
    status: "available",
    image: "/images/products/scales.jpg",
    description:
      "Торговые весы с печатью этикеток Масса-К MK-15.2-ТН21. Максимальная нагрузка 15 кг, дискретность 2/5 г. Подключение к 1С, поддержка PLU до 10 000 товаров.",
    specs: {
      "Макс. нагрузка": "15 кг",
      "Дискретность": "2/5 г",
      "Дисплей": "TFT цветной",
      "PLU": "до 10 000",
      "Интерфейсы": "Ethernet, RS-232, USB",
      "Габариты": "376 × 364 × 133 мм",
      "Гарантия": "18 месяцев",
    },
    isNew: false,
    isPopular: true,
  },
  {
    id: 3,
    slug: "cryspi-elegia-1500",
    title: "Cryspi Elegia К 1500 — Холодильная витрина",
    categorySlug: "holodilnoe",
    brandId: 4,
    country: "Россия",
    price: 487000,
    oldPrice: 542000,
    status: "available",
    image: "/images/products/fridge-showcase.jpg",
    description:
      "Кондитерская холодильная витрина Cryspi Elegia К 1500. Температурный режим +2...+10°С, площадь выкладки 1.44 м², статическое охлаждение с вентилятором.",
    specs: {
      "Температура": "+2...+10 °С",
      "Площадь выкладки": "1.44 м²",
      "Длина": "1500 мм",
      "Охлаждение": "Статическое",
      "Мощность": "450 Вт",
      "Габариты": "1500 × 926 × 1260 мм",
      "Гарантия": "24 месяца",
    },
    isNew: false,
    isPopular: true,
  },
  {
    id: 4,
    slug: "kef-kp120",
    title: "KEF KP 120 — Конвекционная печь",
    categorySlug: "kuhonnoe",
    brandId: 5,
    country: "Турция",
    price: 1250000,
    status: "order",
    image: "/images/products/convection-oven.jpg",
    description:
      "Конвекционная печь KEF KP 120 на 10 уровней GN 1/1. Электронное управление, пароувлажнение, реверсивный вентилятор. Для пекарен, ресторанов и столовых.",
    specs: {
      "Количество уровней": "10 × GN 1/1",
      "Мощность": "16 кВт",
      "Напряжение": "380 В",
      "Пароувлажнение": "Да",
      "Таймер": "0–120 мин",
      "Габариты": "930 × 790 × 1060 мм",
      "Гарантия": "12 месяцев",
    },
    isNew: false,
    isPopular: false,
  },
  {
    id: 5,
    slug: "viatto-va-hcb1500",
    title: "Viatto VA-HCB1500 — Стол холодильный",
    categorySlug: "holodilnoe",
    brandId: 6,
    country: "Китай",
    price: 312000,
    status: "low",
    image: "/images/products/cold-table.jpg",
    description:
      "Холодильный стол Viatto VA-HCB1500 с двумя дверцами. Температурный режим -2...+8°С, рабочая поверхность из нержавеющей стали AISI 304.",
    specs: {
      "Температура": "-2...+8 °С",
      "Объём": "300 л",
      "Двери": "2 распашных",
      "Хладагент": "R134a",
      "Мощность": "280 Вт",
      "Габариты": "1500 × 700 × 850 мм",
      "Гарантия": "12 месяцев",
    },
    isNew: false,
    isPopular: true,
  },
  {
    id: 6,
    slug: "abat-mkpe-400",
    title: "Abat МК-ПЭ-400 — Промышленная плита",
    categorySlug: "kuhonnoe",
    brandId: 7,
    country: "Россия",
    price: 196000,
    status: "available",
    image: "/images/products/industrial-stove.jpg",
    description:
      "Электрическая промышленная плита Abat МК-ПЭ-400 с духовым шкафом. 4 конфорки, мощность 12 кВт. Корпус из нержавеющей стали.",
    specs: {
      "Конфорки": "4 шт.",
      "Мощность": "12 кВт",
      "Напряжение": "380 В",
      "Духовой шкаф": "Да",
      "Материал": "Нержавеющая сталь",
      "Габариты": "840 × 900 × 860 мм",
      "Гарантия": "18 месяцев",
    },
    isNew: true,
    isPopular: false,
  },
  {
    id: 7,
    slug: "fiorenzato-f64e",
    title: "Fiorenzato F64 E — Кофемолка профессиональная",
    categorySlug: "kofejnoe",
    brandId: 3,
    country: "Италия",
    price: 215000,
    status: "new",
    image: "/images/products/coffee-grinder.jpg",
    description:
      "Профессиональная кофемолка Fiorenzato F64 E с плоскими жерновами 64 мм. Электронная дозировка, бункер 1.5 кг. Идеальна для specialty-кофеен.",
    specs: {
      "Жернова": "Плоские 64 мм",
      "Бункер": "1.5 кг",
      "Дозировка": "Электронная",
      "Мощность": "350 Вт",
      "Скорость": "1400 об/мин",
      "Габариты": "180 × 230 × 580 мм",
      "Гарантия": "24 месяца",
    },
    isNew: true,
    isPopular: true,
  },
  {
    id: 8,
    slug: "gastrorag-tvs-300",
    title: "Gastrorag TVS-300 — Вакуумный упаковщик",
    categorySlug: "upakovochnoe",
    brandId: 10,
    country: "Германия",
    price: 178000,
    oldPrice: 198000,
    status: "available",
    image: "/images/products/vacuum-packer.jpg",
    description:
      "Камерный вакуумный упаковщик Gastrorag TVS-300. Длина сварочной планки 300 мм, производительность до 4 м³/ч. Для магазинов, ресторанов и производств.",
    specs: {
      "Сварочная планка": "300 мм",
      "Насос": "Busch, 4 м³/ч",
      "Камера": "330 × 320 × 100 мм",
      "Мощность": "370 Вт",
      "Цикл": "15–40 сек",
      "Габариты": "425 × 424 × 345 мм",
      "Гарантия": "12 месяцев",
    },
    isNew: false,
    isPopular: true,
  },
];

export const advantages: Advantage[] = [
  {
    id: 1,
    title: "Доставка по всему Казахстану",
    description: "Бесплатная доставка при заказе от 500 000 ₸. Отправка в течение 1–3 дней.",
    icon: "Truck",
  },
  {
    id: 2,
    title: "Гарантия до 24 месяцев",
    description: "Официальная гарантия от производителя на всё оборудование.",
    icon: "ShieldCheck",
  },
  {
    id: 3,
    title: "Более 1 000 товаров",
    description: "Широкий ассортимент техники для HoReCa, ритейла и производства.",
    icon: "PackageCheck",
  },
  {
    id: 4,
    title: "Консультация экспертов",
    description: "Помогаем подобрать оборудование под ваш бизнес и бюджет.",
    icon: "Headphones",
  },
];

// ===== HELPERS =====

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("ru-RU").format(price) + " ₸";
}

export function getBrandById(id: number): Brand | undefined {
  return brands.find((b) => b.id === id);
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}
