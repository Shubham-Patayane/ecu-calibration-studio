export type NavItem = {
  id: string;
  label: string;
  icon: string;
};

export const NAV_ITEMS: NavItem[] = [
  {
    id: "setup",
    label: "Setup",
    icon: "M12 3v3m0 12v3m9-9h-3M6 12H3m14.5-6.5-2 2m-7 7-2 2m0-11 2 2m7 7 2 2M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  },
  {
    id: "watchlist",
    label: "Watchlist",
    icon: "M3 12h4l2.5-6 4 12 2.5-6h5",
  },
];
