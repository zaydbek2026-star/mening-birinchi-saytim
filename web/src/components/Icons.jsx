/* TEZ BOZOR — ikonkalar to'plami (inline SVG, tashqi kutubxonasiz) */
const Icon = ({ children, size = 24, strokeWidth = 1.8, fill = 'none', ...rest }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill={fill}
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...rest}
  >
    {children}
  </svg>
);

export const HomeIcon = (p) => (
  <Icon {...p}>
    <path d="M4 10.6 12 4l8 6.6V19a2 2 0 0 1-2 2h-3.6v-6.2H9.6V21H6a2 2 0 0 1-2-2v-8.4Z" />
  </Icon>
);

export const GridIcon = (p) => (
  <Icon {...p}>
    <rect x="4" y="4" width="7" height="7" rx="2" />
    <rect x="13" y="4" width="7" height="7" rx="2" />
    <rect x="4" y="13" width="7" height="7" rx="2" />
    <rect x="13" y="13" width="7" height="7" rx="2" />
  </Icon>
);

export const CartIcon = (p) => (
  <Icon {...p}>
    <path d="M4 5h2.2l2.3 9.2a2 2 0 0 0 1.9 1.5h7.4a2 2 0 0 0 1.9-1.4L21.5 8H7" />
    <circle cx="10" cy="19.5" r="1.4" />
    <circle cx="18" cy="19.5" r="1.4" />
  </Icon>
);

export const HeartIcon = ({ filled = false, ...p }) => (
  <Icon {...p} fill={filled ? 'currentColor' : 'none'}>
    <path d="M12 20s-7.5-4.4-7.5-9.3A4.2 4.2 0 0 1 12 7.8a4.2 4.2 0 0 1 7.5 2.9C19.5 15.6 12 20 12 20Z" />
  </Icon>
);

export const UserIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="8.5" r="3.6" />
    <path d="M4.8 20c.6-3.5 3.6-5.6 7.2-5.6s6.6 2.1 7.2 5.6" />
  </Icon>
);

export const SearchIcon = (p) => (
  <Icon {...p}>
    <circle cx="11" cy="11" r="6.2" />
    <path d="m16 16 4 4" />
  </Icon>
);

export const PlusIcon = (p) => (
  <Icon {...p} strokeWidth={2.4}>
    <path d="M12 5.5v13M5.5 12h13" />
  </Icon>
);

export const MinusIcon = (p) => (
  <Icon {...p} strokeWidth={2.4}>
    <path d="M5.5 12h13" />
  </Icon>
);

export const TrashIcon = (p) => (
  <Icon {...p}>
    <path d="M4.5 7h15M9.5 7V4.8h5V7M6.5 7l.8 12.2a2 2 0 0 0 2 1.8h5.4a2 2 0 0 0 2-1.8L17.5 7" />
  </Icon>
);

export const ArrowLeftIcon = (p) => (
  <Icon {...p} strokeWidth={2.2}>
    <path d="M19 12H5m0 0 6-6m-6 6 6 6" />
  </Icon>
);

export const ChevronRightIcon = (p) => (
  <Icon {...p} strokeWidth={2.2}>
    <path d="m9 5 7 7-7 7" />
  </Icon>
);

export const CheckIcon = (p) => (
  <Icon {...p} strokeWidth={2.6}>
    <path d="m5 12.5 4.5 4.5L19 7" />
  </Icon>
);

export const CloseIcon = (p) => (
  <Icon {...p} strokeWidth={2.4}>
    <path d="m6 6 12 12M18 6 6 18" />
  </Icon>
);

export const PhoneIcon = (p) => (
  <Icon {...p}>
    <path d="M6.5 3.5h3l1.4 4-2 1.4a10.6 10.6 0 0 0 5.2 5.2l1.4-2 4 1.4v3a2.5 2.5 0 0 1-2.7 2.5C10.3 18.2 5.8 13.7 4 6.2A2.5 2.5 0 0 1 6.5 3.5Z" />
  </Icon>
);

export const PinIcon = (p) => (
  <Icon {...p}>
    <path d="M12 21s6.5-6.1 6.5-10.4a6.5 6.5 0 0 0-13 0C5.5 14.9 12 21 12 21Z" />
    <circle cx="12" cy="10.4" r="2.4" />
  </Icon>
);

export const PercentIcon = (p) => (
  <Icon {...p}>
    <path d="M6 18 18 6" />
    <circle cx="7.5" cy="7.5" r="2.2" />
    <circle cx="16.5" cy="16.5" r="2.2" />
  </Icon>
);

export const ClockIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="8.2" />
    <path d="M12 7.5V12l3 1.8" />
  </Icon>
);

export const TruckIcon = (p) => (
  <Icon {...p}>
    <path d="M3 7h9v9H3zM12 10h4l3 3v3h-7z" />
    <circle cx="7" cy="18" r="1.6" />
    <circle cx="16.5" cy="18" r="1.6" />
  </Icon>
);

export const StarIcon = ({ filled = false, ...p }) => (
  <Icon {...p} fill={filled ? 'currentColor' : 'none'}>
    <path d="m12 4 2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.7 9.6 9 12 4Z" />
  </Icon>
);

export const EditIcon = (p) => (
  <Icon {...p}>
    <path d="M4 20h4l10-10a2.5 2.5 0 0 0-3.5-3.5L4.5 16.5 4 20Z" />
    <path d="m13.5 7 3.5 3.5" />
  </Icon>
);

export const BoxIcon = (p) => (
  <Icon {...p}>
    <path d="m12 3 8 4.2v9.6L12 21l-8-4.2V7.2L12 3Z" />
    <path d="m4 7.2 8 4.3 8-4.3M12 11.5V21" />
  </Icon>
);

export const WhatsAppIcon = (p) => (
  <Icon {...p}>
    <path d="M20.2 11.8a8.1 8.1 0 0 1-11.9 7.2L4 20.2l1.3-4.2a8.1 8.1 0 1 1 14.9-4.2Z" />
    <path d="M9.2 9.1c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.6 1.5c.1.2 0 .4-.1.5l-.5.6c-.1.1-.2.3-.1.5.4.8 1.2 1.6 2.1 2 .2.1.4 0 .5-.1l.6-.6c.1-.2.3-.2.5-.1l1.4.7c.3.1.4.3.3.6-.2.9-.9 1.5-1.9 1.6-1 .1-2.2-.3-3.6-1.4-1.3-1-2.3-2.4-2.5-3.4-.1-.6 0-1.2.4-1.9Z" />
  </Icon>
);

export const TelegramIcon = (p) => (
  <Icon {...p}>
    <path d="M21.2 4.6 2.9 11.4c-.9.3-.9 1.5.1 1.7l4.3 1.1 1.6 4.7c.2.7 1.1.9 1.6.3l2.3-2.5 4 2.8c.7.5 1.6.1 1.8-.7l2.4-12.6c.2-.9-.7-1.6-1.5-1.3Z" />
    <path d="m7.6 14.1 9.6-6.7-7.3 7.9" />
  </Icon>
);

/* --------------------------- kategoriya ikonkalari -------------------------- */

export const CupIcon = (p) => (
  <Icon {...p}>
    <path d="M5.5 8.5h10v4.6a5 5 0 0 1-5 5h-.2a5 5 0 0 1-4.8-4.4V8.5Z" />
    <path d="M15.5 9.6h1.4a2.4 2.4 0 0 1 0 4.8h-1.4" />
    <path d="M8.2 3.6c.7.8.7 1.5 0 2.3M11.4 3.2c.7.8.7 1.5 0 2.3" />
  </Icon>
);

export const BeautyIcon = (p) => (
  <Icon {...p}>
    <path d="M10 3h4v2.6h-4z" />
    <path d="M9 5.6h6l.9 12.6a2 2 0 0 1-2 2.1h-3.8a2 2 0 0 1-2-2.1L9 5.6Z" />
    <path d="M9.6 12.4h4.8" />
  </Icon>
);

export const JarIcon = (p) => (
  <Icon {...p}>
    <path d="M7.6 8.6h8.8v9.6a3.4 3.4 0 0 1-3.4 3.4h-2a3.4 3.4 0 0 1-3.4-3.4V8.6Z" />
    <path d="M8.6 8.6V6.2h6.8v2.4" />
    <path d="M9.4 6.2V3.4h5.2v2.8" />
    <rect x="9.6" y="11.6" width="4.8" height="4.6" rx="1.2" />
  </Icon>
);

export const ChipsIcon = (p) => (
  <Icon {...p}>
    <path d="M6.2 4.6c2 1 3.9-1 5.8 0s3.8-1 5.8 0l-1.6 14.2a1 1 0 0 1-1 .8H8.8a1 1 0 0 1-1-.8L6.2 4.6Z" />
    <path d="M9.4 10.6h5.2M9.4 14.2h5.2" />
  </Icon>
);

export const MeatIcon = (p) => (
  <Icon {...p}>
    <path d="M4 12.2c0-3.4 2.8-6.2 6.2-6.2h3.6a6.2 6.2 0 0 1 0 12.4h-3.6A6.2 6.2 0 0 1 4 12.2Z" />
    <circle cx="14.2" cy="12.2" r="2.1" />
    <path d="M4.4 12.2h2.2" />
  </Icon>
);

export const WaterIcon = (p) => (
  <Icon {...p}>
    <path d="M12 3.6s-5.6 6.2-5.6 10.2a5.6 5.6 0 0 0 11.2 0C17.6 9.8 12 3.6 12 3.6Z" />
    <path d="M9.6 14.4a2.6 2.6 0 0 0 2.4 2.4" />
  </Icon>
);

export const SauceIcon = (p) => (
  <Icon {...p}>
    <path d="M10.2 3h3.6v2.2l1 2v11.6a2 2 0 0 1-2 2h-1.6a2 2 0 0 1-2-2V7.2l1-2V3Z" />
    <path d="M9.2 11.6h5.6" />
  </Icon>
);

export const DumplingIcon = (p) => (
  <Icon {...p}>
    <path d="M3.8 14.2a8.2 8.2 0 0 1 16.4 0v.6a3 3 0 0 1-3 3H6.8a3 3 0 0 1-3-3v-.6Z" />
    <path d="M8.4 12.6c.5 1 .5 2 0 3M12 11.6c.6 1.2.6 2.4 0 3.6M15.6 12.6c.5 1 .5 2 0 3" />
  </Icon>
);

export const CATEGORY_ICONS = {
  cup: CupIcon,
  beauty: BeautyIcon,
  jar: JarIcon,
  chips: ChipsIcon,
  meat: MeatIcon,
  water: WaterIcon,
  sauce: SauceIcon,
  dumpling: DumplingIcon,
};
