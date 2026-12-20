import { LucideIcon } from 'lucide-react';

export interface Auth {
    user: User;
    can: {
        manageUsers: boolean;
        manageSettings: boolean;
    };
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    url: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
}

export interface Image {
    id: number;
    url: string;
    srcset: string | null;
    alt: string;
    width: number | null;
    height: number | null;
}

export interface SiteLink {
    label: string;
    href: string;
    external: boolean;
}

export interface Site {
    company_name: string;
    tagline: string | null;
    primary_color: string;
    logo: Image | null;
    logo_dark: Image | null;
    favicon_url: string | null;
    contact: {
        email: string | null;
        phone: string | null;
        address: string | null;
        map_url: string | null;
        business_hours: string | null;
    };
    social_links: { platform: string; url: string }[];
    navigation: SiteLink[];
    footer_text: string | null;
    footer_links: SiteLink[];
}

export interface Seo {
    title: string;
    description: string | null;
    canonical: string;
    image: string | null;
    image_alt: string | null;
    type: string;
    site_name: string;
    noindex: boolean;
    json_ld: Record<string, unknown>[];
}

export interface SharedData {
    name: string;
    auth: Auth;
    site: Site;
    flash?: {
        success?: string | null;
        error?: string | null;
    };
    [key: string]: unknown;
}

export interface User {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'editor';
    avatar?: string | null;
    [key: string]: unknown;
}

export interface PaginationLink {
    url?: string | null;
    label: string;
    active: boolean;
}

export interface Paginated<T> {
    data: T[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    from?: number | null;
    to?: number | null;
    total: number;
    per_page: number;
}

/* Public content shapes (see App\Support\Present). */

export interface CategoryCard {
    id: number;
    name: string;
    slug: string;
    summary: string | null;
    url: string;
    image: Image | null;
}

export interface ProductCard {
    id: number;
    type: 'product' | 'service';
    type_label: string;
    title: string;
    slug: string;
    summary: string | null;
    url: string;
    image: Image | null;
    category: { name: string; url: string } | null;
}

export interface ProjectCard {
    id: number;
    title: string;
    slug: string;
    client_name: string | null;
    industry: string | null;
    summary: string | null;
    completed_on: string | null;
    url: string;
    image: Image | null;
}

export interface PartnerItem {
    id: number;
    name: string;
    partner_type: string | null;
    description: string | null;
    website_url: string | null;
    logo: Image | null;
}

export interface TeamMemberItem {
    id: number;
    name: string;
    position: string | null;
    bio: string | null;
    profile_url: string | null;
    photo: Image | null;
}

/* Admin shapes. */

export type MediaValue = {
    id: number;
    url: string;
    alt?: string | null;
    name?: string | null;
};

export type PublicationState = 'draft' | 'scheduled' | 'published';

export interface PublishingValues {
    status: 'draft' | 'published';
    state: PublicationState;
    published_at: string | null;
    created_at: string | null;
    updated_at: string | null;
    updated_by: string | null;
}

export interface Option {
    value: string | number;
    label: string;
    group?: string | null;
}
