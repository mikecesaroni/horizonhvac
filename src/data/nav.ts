import { services, serviceHref } from "./services";

export type NavItem = {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
};

// Header and Footer both render from this list, so adding a page here surfaces it
// in both places, and, just as importantly, gives it internal links. Pages with
// no internal links pointing at them are the ones crawlers and AI assistants miss.
export const navItems: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "About",
    href: "/about/",
    children: [
      { label: "About Us", href: "/about/" },
      { label: "Licensing & Credentials", href: "/credentials/" },
      { label: "FAQ", href: "/frequently-asked-questions/" },
    ],
  },
  {
    label: "Services",
    href: "/services/",
    children: [
      { label: "All Services", href: "/services/" },
      ...services.map((s) => ({ label: s.name, href: serviceHref(s) })),
      { label: "RI Heat Pump Rebates", href: "/rhode-island-heat-pump-rebates/" },
    ],
  },
  { label: "Financing", href: "/financing/" },
  {
    label: "Service Areas",
    href: "/service-areas/",
    children: [{ label: "All Service Areas", href: "/service-areas/" }],
  },
  { label: "Horizon Comfort Club", href: "/horizon-comfort-club/" },
  { label: "Blogs", href: "/blog/" },
  { label: "Careers", href: "/careers/" },
  { label: "Shop", href: "/shop/" },
  { label: "Contact", href: "/contact/" },
  { label: "Emergency Service", href: "/emergency/" },
];
